---
name: avis-google
description: Gestion des avis clients Google du site Taxi Gervais. À utiliser dès qu'il s'agit d'ajouter, modifier ou supprimer un avis client, de mettre à jour le nombre total d'avis ou la note moyenne, de toucher au carrousel d'avis, aux témoignages, à l'aggregateRating ou au JSON-LD LocalBusiness. Les avis sont dupliqués dans trois fichiers avec un compteur répliqué à huit endroits, et l'écart volontaire d'un avis entre deux listes se fait facilement casser par erreur : consulte ce skill avant de modifier quoi que ce soit qui touche aux avis, même pour un changement d'apparence anodin.
---

# Avis Google — Taxi Gervais

Les avis Google sont **recopiés à la main** dans le dépôt. Aucun appel à l'API Google Places, aucune récupération au moment du build : ce sont des données statiques, saisies depuis une capture d'écran ou la fiche Google.

Conséquence directe : les mêmes avis existent en plusieurs exemplaires dans le code, et le nombre total est répliqué à huit endroits. Un ajout partiel ne casse pas le build — il produit un site incohérent qui passe la CI sans broncher. D'où ce skill.

## Les trois sources, et à quoi chacune sert

| Fichier | Rôle | Contenu |
|---|---|---|
| `src/components/GoogleReviews.astro` | Carrousel visible sur l'accueil | Tableau `reviews`, une sélection d'avis, du plus récent au plus ancien |
| `src/layouts/Layout.astro` | JSON-LD `LocalBusiness`, injecté sur **toutes** les pages | Tableau `review` + `aggregateRating` lu par Google |
| `src/components/Testimonials.astro` | Bloc « pourquoi me choisir », 2 citations mises en avant | Tableau `testimonials`, textes **raccourcis et anonymisés** (« Sophie M. ») |

Les deux premières listes contiennent le texte intégral des avis. La troisième est une vitrine éditoriale : elle ne suit pas les mêmes règles et n'a pas à être complétée à chaque nouvel avis.

Ces listes ne sont pas synchronisées automatiquement. Ajouter un avis au carrousel sans l'ajouter au JSON-LD est déjà arrivé plusieurs fois dans l'histoire du dépôt — cinq avis avaient dérivé ainsi avant d'être rattrapés. Le script de vérification (plus bas) existe précisément pour détecter ça.

## Trois nombres différents, et ce qu'ils mesurent

C'est la source de confusion principale. À l'état actuel du dépôt :

| Nombre | Ce que c'est | Où le lire |
|---|---|---|
| **142** | cartes du carrousel | longueur du tableau `reviews` |
| **143** | avis dans les données structurées | longueur du tableau `review` |
| **144** | total de la fiche Google | `reviewCount`, et les 8 compteurs affichés |

Les écarts sont explicables et sains :

- **143 − 142 = 1** : l'avis négatif, présent dans le JSON-LD et pas dans le carrousel (voir ci-dessous) ;
- **144 − 143 = 1** : un avis existe sur la fiche Google sans avoir été recopié dans le dépôt. C'est normal — les tableaux sont des sélections, pas des miroirs. Lequel ? C'est indéterminable depuis le code.

Cette arithmétique tient parce qu'il n'y a **aucun doublon** dans le JSON-LD (vérifié : 143 couples auteur+texte distincts). Le nom `Sébastien` apparaît deux fois, avec deux textes différents : ce sont deux avis distincts, pas une saisie en double. Un vrai doublon casserait le rapprochement avec le total de la fiche, d'où le contrôle correspondant dans le script.

## L'écart d'un avis entre les deux listes est voulu

L'avis en question est le seul avis 1 étoile de la fiche (auteur : `Imc France`). Il est présent dans le JSON-LD et absent du carrousel :

- **dans le JSON-LD**, parce que sélectionner uniquement les avis 5 étoiles dans des données structurées destinées à Google est une pratique risquée. Le `reviewCount` doit refléter la réalité de la fiche, et un échantillon d'avis exclusivement élogieux face à une fiche publique qui contient un avis négatif est précisément le genre d'incohérence que Google sait repérer ;
- **absent du carrousel**, parce que c'est un espace commercial où le propriétaire choisit ce qu'il met en avant.

Si tu constates que les deux listes ont exactement le même nombre d'avis, quelque chose s'est cassé : soit l'avis négatif a disparu du JSON-LD, soit il a été ajouté au carrousel par mégarde. Vérifie avant de « corriger » l'écart.

## Le compteur total : huit emplacements

Le nombre total d'avis affiché est celui de la **fiche Google**, pas la longueur des tableaux du code. Les tableaux sont des sélections ; le total, lui, croît à chaque nouvel avis reçu, y compris ceux qu'on ne recopie pas.

Quand ce total change, ces huit occurrences doivent bouger ensemble :

| Fichier | Contexte |
|---|---|
| `src/components/Hero.astro` | badge de preuve sociale du hero d'accueil |
| `src/components/Footer.astro` | ligne d'étoiles du pied de page |
| `src/components/Testimonials.astro` | lien « Lire les N avis » |
| `src/components/GoogleReviews.astro` | badge d'en-tête du carrousel |
| `src/layouts/Layout.astro` | `aggregateRating.reviewCount` du JSON-LD |
| `src/pages/index.astro` | meta description (« noté 5/5 sur N avis ») |
| `src/pages/taxi-vendee.astro` | badge du hero |
| `src/pages/taxi-vendee.astro` | bloc de réassurance (« 5,0 / 5 sur N avis ») |

Le plus sûr est de ne pas se fier à cette liste mais de chercher l'ancien nombre partout, puisque de nouvelles pages peuvent en ajouter :

```bash
grep -rn '<ancien-total>' src/
```

Après remplacement, la même commande doit ne plus rien renvoyer. Attention aux faux positifs : un nombre comme `142` peut apparaître dans un prix ou un numéro de ligne, relis chaque occurrence avant de la remplacer.

La meta description de l'accueil est plafonnée à 155 caractères. Passer de 99 à 100 avis, ou de 999 à 1000, la rallonge d'un caractère : revérifie sa longueur dans ce cas.

## Ajouter un nouvel avis

### 1. Relever l'avis

Il faut l'auteur tel qu'affiché, la note, l'ancienneté relative (« il y a un jour », « il y a 2 semaines ») et le texte.

L'ancienneté est stockée en relatif, donc elle **périme**. C'est un défaut assumé du format actuel : ne cherche pas à recalculer les dates des anciens avis, contente-toi de saisir juste celle du nouveau.

### 2. Recopier le texte mot pour mot

Un avis est le propos d'une personne réelle. Le réécrire, même pour l'améliorer, revient à fabriquer un faux témoignage. Donc :

- **les fautes restent** : `Il nous à sauvé`, `je recomende`, `a ses côté` sont dans le dépôt tels que leurs auteurs les ont écrits ;
- **la ponctuation d'origine reste**, espaces avant virgule compris : `belle conduite , voiture vraiment propre` ;
- **les emoji restent** : ils sont écrits directement en UTF-8, sans échappement ;
- **les sauts de ligne** deviennent `\n` dans les deux fichiers (chaîne JS d'un côté, chaîne JSON de l'autre — même échappement) ;
- **un texte tronqué par Google** (le fameux `… plus` de l'interface) se termine par trois points de suspension `...`. Plusieurs avis du dépôt suivent déjà cette convention. Ne tente pas de deviner la fin.

Si le texte contient une apostrophe droite ou typographique, garde celle d'origine ; les deux cohabitent déjà dans le fichier.

### 3. Ajouter au carrousel

Dans `src/components/GoogleReviews.astro`, tableau `reviews`, **à la place chronologique correcte** : la liste va du plus récent au plus ancien et l'ordre d'affichage en dépend directement.

```js
{
  author: "POIREAUD Camille",
  rating: 5,
  text: "Merci Anthony! Super aimable, voiture nickel, prix très honnêtes. On garde le contact pour les prochaines occasions. Il nous à sauvé car la SNCF...",
  date: "il y a un jour",
},
```

`rating` est un **nombre** ici. Aucun script à toucher : la pagination du carrousel compte les cartes présentes dans le DOM, elle s'ajuste seule.

### 4. Ajouter au JSON-LD

Dans `src/layouts/Layout.astro`, tableau `review`, dans le **même ordre** que le carrousel pour que les deux listes restent lisibles côte à côte.

```json
{
  "@type": "Review",
  "author": { "@type": "Person", "name": "POIREAUD Camille" },
  "reviewRating": {
    "@type": "Rating",
    "ratingValue": "5",
    "bestRating": "5"
  },
  "reviewBody": "Merci Anthony! Super aimable, voiture nickel, prix très honnêtes. On garde le contact pour les prochaines occasions. Il nous à sauvé car la SNCF..."
},
```

Deux différences avec le carrousel, faciles à rater :

- `ratingValue` est une **chaîne** (`"5"`), pas un nombre ;
- l'auteur porte un `@type`. Utilise `Organization` quand le compte Google est manifestement un commerce (`Au Goût Du Jour`, un restaurant), et `Person` sinon. En cas de doute, `Person` : c'est le choix par défaut du dépôt et une erreur sans conséquence sur l'affichage. Ne présume pas qu'un pseudonyme fantaisiste désigne une entreprise.

### 5. Mettre à jour le total

Le nouveau total est celui affiché sur la fiche Google, pas l'ancien + 1 : entre deux mises à jour, des avis ont pu être déposés sans être recopiés. Si l'utilisateur donne le chiffre, utilise le sien. Voir la section sur les huit emplacements.

### 6. Vérifier

```bash
npm run build && python3 .claude/skills/avis-google/scripts/check-avis.py
```

Le script contrôle ce qu'un build réussi ne garantit pas : que le JSON-LD est parsable, que le compteur est le même partout, que tout avis du carrousel figure dans le JSON-LD, et que l'écart avec l'avis négatif est intact. Il lit le HTML généré, donc le build doit passer d'abord.

## Modifier ou supprimer un avis

Même logique en miroir : toute suppression doit se faire **dans les deux listes**, et le total doit être recalé sur la fiche Google réelle (un avis retiré par son auteur fait baisser le `reviewCount`).

Si on te demande de supprimer l'avis négatif du JSON-LD, signale d'abord le risque décrit plus haut — une note moyenne de 5,0 sur une fiche qui contient un avis 1 étoile est vérifiable par quiconque, Google compris. Puis laisse le propriétaire décider : c'est sa fiche et son arbitrage.

## Ce qu'on ne peut pas automatiser

**Il n'y a aucun moyen de récupérer la liste des avis par programme depuis ce dépôt.** Deux raisons, à connaître avant de s'y essayer :

- l'environnement d'exécution bloque `google.com` au niveau du proxy réseau, donc toute tentative de crawl échoue immédiatement ;
- même sans ce blocage, l'API officielle Google Places ne renvoie que **5 avis** par fiche, jamais l'historique complet. Et les pages d'avis de Google Search et Maps sont rendues en JavaScript avec des protections anti-scraping : les gratter serait à la fois fragile et contraire aux conditions d'utilisation.

Donc la réconciliation avec la fiche réelle est **manuelle**. Si on te demande quel avis manque, ou de vérifier que le total est juste, la seule voie fiable est de demander au propriétaire une capture ou un copier-coller de sa fiche. Ne présente jamais une liste d'avis reconstituée autrement que depuis le dépôt ou depuis ce que le propriétaire a fourni : inventer un avis client, même plausible, est un faux témoignage.

## Les avis sans commentaire

17 avis du JSON-LD ont un `reviewBody` vide. Ce sont de vraies notes déposées sans texte — Google le permet. Ils comptent dans la note moyenne et leur présence est légitime.

Un `reviewBody` vide reste néanmoins peu utile dans des données structurées, et Google peut simplement les ignorer. Si un jour on nettoie ce fichier, ce sont eux les candidats, et les retirer du tableau `review` n'oblige pas à toucher au `reviewCount` puisque celui-ci reflète la fiche, pas le tableau. Ne le fais pas de ta propre initiative : le contenu du tableau est un choix éditorial du propriétaire.

## Piège si tu écris un outil sur ces fichiers

Dans le carrousel, la plupart des avis utilisent des guillemets doubles, mais **au moins un utilise des guillemets simples** pour `text`, parce que son contenu comporte lui-même des guillemets doubles (l'avis de `Patrick Quesne`). Une expression régulière qui ne cherche que `text: "…"` le manque silencieusement et sous-compte la liste d'une unité — exactement le genre d'erreur qui fait croire à une désynchronisation inexistante.

Le contournement retenu dans `scripts/check-avis.py` est de compter la clé `author`, qui n'a pas ce problème, plutôt que l'objet entier.

## Le point qui prête à confusion

Sous le carrousel, la pagination affiche `1 / 142` alors que le badge juste au-dessus annonce `144 avis`. Les deux nombres sont corrects et ne mesurent pas la même chose : la pagination compte les cartes du carrousel, le badge donne le total de la fiche Google. C'est le comportement d'origine, mais il devient déroutant à mesure que les deux nombres se rapprochent. Si on te demande de « corriger » cette incohérence, il n'y a rien à réparer — c'est un choix de formulation à trancher avec le propriétaire.

## Liens Google

`GoogleReviews.astro` contient deux URL codées en dur, `googleReviewsLink` (lire les avis) et `writeReviewLink` (en déposer un). Ce sont de longues URL de recherche Google avec des paramètres de session. Elles fonctionnent aujourd'hui mais sont fragiles par nature : si l'une casse, il faut la régénérer depuis la fiche, pas la rafistoler paramètre par paramètre.
