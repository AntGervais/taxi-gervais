#!/usr/bin/env python3
"""Contrôle la cohérence des avis Google du site Taxi Gervais.

Les avis sont saisis à la main dans plusieurs fichiers, et le total est répliqué
à travers le site. Un oubli ne casse pas le build : il produit un site
incohérent qui passe la CI. Ce script vérifie ce que le build ne voit pas.

Usage, depuis la racine du dépôt et après `npm run build` :

    python3 .claude/skills/avis-google/scripts/check-avis.py

Le script lit le HTML généré pour le JSON-LD (c'est ce que Google verra
réellement) et les sources pour le carrousel. Sortie 0 si tout est cohérent,
1 sinon.
"""

from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

# Auteur du seul avis négatif de la fiche. Il est volontairement dans le JSON-LD
# et absent du carrousel : voir la section correspondante du SKILL.md.
AVIS_NEGATIF = "Imc France"

HTML_ACCUEIL = Path("dist/index.html")
CARROUSEL = Path("src/components/GoogleReviews.astro")
SRC = Path("src")

erreurs: list[str] = []
avertissements: list[str] = []


def echec(message: str) -> None:
    erreurs.append(message)


def alerte(message: str) -> None:
    avertissements.append(message)


def charger_json_ld() -> dict:
    """Renvoie le bloc LocalBusiness du HTML généré, en validant le JSON."""
    if not HTML_ACCUEIL.exists():
        print(f"✗ {HTML_ACCUEIL} absent — lance `npm run build` d'abord.")
        sys.exit(1)

    html = HTML_ACCUEIL.read_text(encoding="utf-8")
    blocs = re.findall(
        r'<script type="application/ld\+json">(.*?)</script>', html, re.S
    )
    if not blocs:
        print("✗ aucun bloc JSON-LD dans le HTML généré.")
        sys.exit(1)

    local_business = None
    for i, bloc in enumerate(blocs, 1):
        try:
            donnees = json.loads(bloc)
        except json.JSONDecodeError as exc:
            # Une virgule en trop suffit : Google ignore alors tout le bloc,
            # silencieusement, sans que rien ne casse côté build.
            print(f"✗ bloc JSON-LD n°{i} illisible : {exc}")
            sys.exit(1)
        if donnees.get("@type") == "LocalBusiness":
            local_business = donnees

    if local_business is None:
        print("✗ pas de bloc LocalBusiness sur l'accueil.")
        sys.exit(1)
    return local_business


def auteurs_carrousel() -> list[str]:
    """Auteurs du carrousel, dans l'ordre du fichier.

    On lit la clé `author` seule plutôt que l'objet entier : au moins un avis
    utilise des guillemets simples pour `text` parce que son contenu comporte
    des guillemets doubles, et une expression plus large le manquerait.
    """
    source = CARROUSEL.read_text(encoding="utf-8")
    return re.findall(r'author:\s*"((?:[^"\\]|\\.)*)"', source)


def totaux_affiches() -> dict[int, list[str]]:
    """Tous les totaux d'avis trouvés dans les sources, avec leur emplacement."""
    trouves: dict[int, list[str]] = {}
    motifs = (
        re.compile(r"(\d{2,5})\s*(?:</span>\s*)?avis"),
        re.compile(r'"reviewCount":\s*"(\d+)"'),
        re.compile(r"sur\s+(\d{2,5})\s+avis"),
    )
    for fichier in sorted(SRC.rglob("*.astro")):
        for numero, ligne in enumerate(
            fichier.read_text(encoding="utf-8").splitlines(), 1
        ):
            for motif in motifs:
                for valeur in motif.findall(ligne):
                    # Plusieurs motifs peuvent matcher la même ligne : on ne
                    # veut pas la citer deux fois dans le rapport.
                    lieux = trouves.setdefault(int(valeur), [])
                    lieu = f"{fichier}:{numero}"
                    if lieu not in lieux:
                        lieux.append(lieu)
    return trouves


def main() -> int:
    local_business = charger_json_ld()
    avis_ld = local_business.get("review", [])
    noms_ld = [a["author"]["name"] for a in avis_ld]
    total_declare = int(local_business["aggregateRating"]["reviewCount"])
    noms_carrousel = auteurs_carrousel()

    print(f"JSON-LD  : {len(avis_ld)} avis, reviewCount = {total_declare}")
    print(f"Carrousel : {len(noms_carrousel)} avis")
    print()

    # 1. Tout avis montré dans le carrousel doit exister dans les données
    # structurées : c'est la désynchronisation qui s'est déjà produite.
    manquants = Counter(noms_carrousel) - Counter(noms_ld)
    if manquants:
        echec(
            "avis du carrousel absents du JSON-LD : "
            + ", ".join(sorted(manquants.elements()))
        )

    # 2. L'écart d'un avis est voulu, et c'est l'avis négatif qui le porte.
    if AVIS_NEGATIF not in noms_ld:
        echec(
            f"l'avis négatif ({AVIS_NEGATIF}) a disparu du JSON-LD — "
            "une note de 5,0 sans lui devient invérifiable face à la fiche"
        )
    if AVIS_NEGATIF in noms_carrousel:
        alerte(
            f"l'avis négatif ({AVIS_NEGATIF}) est passé dans le carrousel, "
            "ce qui n'était pas le cas historiquement"
        )

    en_trop = Counter(noms_ld) - Counter(noms_carrousel)
    attendu = {AVIS_NEGATIF}
    if set(en_trop) - attendu:
        alerte(
            "avis présents seulement dans le JSON-LD, en plus de l'avis "
            "négatif : " + ", ".join(sorted(set(en_trop) - attendu))
        )

    # 3. Un doublon fausse le rapprochement avec le total de la fiche Google.
    doublons = [
        nom
        for nom, n in Counter(
            (a["author"]["name"], a["reviewBody"]) for a in avis_ld
        ).items()
        if n > 1
    ]
    if doublons:
        echec(f"doublons exacts dans le JSON-LD : {doublons}")

    # 4. Le total doit être identique partout où il est affiché.
    totaux = totaux_affiches()
    if len(totaux) > 1:
        detail = "; ".join(
            f"{valeur} ({', '.join(lieux[:3])}{'…' if len(lieux) > 3 else ''})"
            for valeur, lieux in sorted(totaux.items())
        )
        echec(f"totaux d'avis divergents dans les sources : {detail}")
    elif totaux and total_declare not in totaux:
        echec(
            f"reviewCount ({total_declare}) différent du total affiché "
            f"({list(totaux)[0]})"
        )

    # 5. Le total de la fiche dépasse forcément ce qu'on a recopié. Un total
    # inférieur signale une erreur de saisie.
    if total_declare < len(avis_ld):
        echec(
            f"reviewCount ({total_declare}) inférieur au nombre d'avis "
            f"recopiés ({len(avis_ld)})"
        )
    elif total_declare > len(avis_ld):
        print(
            f"ℹ {total_declare - len(avis_ld)} avis de la fiche Google ne sont "
            "recopiés nulle part — normal, les listes sont des sélections."
        )

    # 6. Signal de qualité, pas une erreur : un reviewBody vide est un avis
    # noté sans commentaire. C'est réel, mais peu utile dans les données
    # structurées.
    vides = sum(1 for a in avis_ld if not a["reviewBody"].strip())
    if vides:
        print(
            f"ℹ {vides} avis du JSON-LD ont un reviewBody vide "
            "(notes sans commentaire)."
        )

    print()
    for message in avertissements:
        print(f"⚠ {message}")
    for message in erreurs:
        print(f"✗ {message}")

    if erreurs:
        print(f"\n{len(erreurs)} incohérence(s) à corriger.")
        return 1
    print("✓ avis cohérents.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
