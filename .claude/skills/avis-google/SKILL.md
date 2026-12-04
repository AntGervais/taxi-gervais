---
name: avis-google
description: Gestion des avis clients Google du site Taxi Gervais. À utiliser pour mettre à jour le total ou la note de la fiche Google, modifier la sélection d'avis du carrousel ou éditer les témoignages mis en avant.
---

# Avis Google de Taxi Gervais

- `src/data/google-rating.ts` contient la note et le total affichés sur la fiche Google. Les badges du site partagent ces valeurs.
- `src/components/GoogleReviews.astro` affiche une sélection d'avis recopiés à la main. La pagination compte les cartes de cette sélection.
- `src/components/Testimonials.astro` présente deux citations raccourcies et anonymisées.

## Mettre à jour la note ou le total

Relever les deux valeurs sur la fiche Google ou dans la capture fournie par le propriétaire. Reporter les valeurs vérifiées dans `src/data/google-rating.ts`. Un avis reçu sur la fiche peut augmenter le total sans être ajouté à la sélection du site.

## Modifier la sélection

Recopier l'auteur, la note, le texte et l'ancienneté relative tels qu'ils apparaissent sur la fiche. Conserver les fautes, la ponctuation, les emoji et les sauts de ligne. Pour un texte tronqué, garder seulement l'extrait vérifié suivi de trois points.

Insérer l'avis dans `reviews` du plus récent au plus ancien. Le champ `rating` est un nombre. Le carrousel recalcule sa pagination à partir des cartes affichées. Les témoignages anonymisés restent des choix éditoriaux indépendants.

Pour une synchronisation future, utiliser l'API Google Business Profile avec l'accès du gestionnaire. Pour une mise à jour manuelle, s'appuyer sur la fiche ou sur la copie fournie par le propriétaire.

## Vérifier

```bash
npm run build && python3 .claude/skills/avis-google/scripts/check-avis.py
```

Le contrôle lit le HTML généré et vérifie le comptage. Le JSON-LD `LocalBusiness` décrit l'entreprise et ses coordonnées. Les avis de Taxi Gervais sont affichés dans les composants visibles, conformément aux [consignes Google sur les avis d'une entreprise sur son propre site](https://developers.google.com/search/docs/appearance/structured-data/review-snippet).
