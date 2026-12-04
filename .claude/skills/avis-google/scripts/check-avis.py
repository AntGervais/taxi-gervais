#!/usr/bin/env python3
"""Vérifie les avis dans le HTML généré après npm run build."""

import json
import re
import sys
from pathlib import Path


PAGES = (Path("dist/index.html"), Path("dist/taxi-vendee/index.html"))


def verifier_page(page: Path) -> tuple[str, set[int]]:
    html = page.read_text(encoding="utf-8")
    scripts = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    local_business = next(
        (bloc for bloc in map(json.loads, scripts) if bloc.get("@type") == "LocalBusiness"),
        None,
    )
    if local_business is None:
        raise ValueError(f"{page} ne contient pas de bloc LocalBusiness.")

    if {"review", "aggregateRating"} & local_business.keys():
        raise ValueError(f"{page} contient des avis dans le balisage LocalBusiness.")

    totaux = {
        int(nombre)
        for nombre in re.findall(r"(\d+)\s*(?:</span>\s*)?avis\b", html)
    }
    if len(totaux) != 1:
        raise ValueError(f"{page} contient des compteurs d'avis incohérents : {totaux}.")
    return html, totaux


def main() -> int:
    try:
        accueil, totaux_accueil = verifier_page(PAGES[0])
        _, totaux_vendee = verifier_page(PAGES[1])
        if totaux_accueil != totaux_vendee:
            raise ValueError("Le total d'avis de l'accueil diffère de la page Vendée.")

        total = next(iter(totaux_accueil))
        cartes = len(re.findall(r'class="[^"]*\breview-text\b[^"]*"', accueil))
        if not 0 < cartes <= total:
            raise ValueError(f"Le carrousel contient {cartes} cartes pour {total} avis Google.")

        print(f"Avis cohérents : {total} avis Google, {cartes} cartes.")
        return 0
    except (OSError, ValueError) as erreur:
        print(erreur, file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
