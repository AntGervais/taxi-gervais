# Taxi Anthony Gervais

Site web pour le service de taxi à La Roche-sur-Yon (85).

## Tech

- Astro 7
- Tailwind CSS 4

## Commandes

```bash
npm run dev      # Serveur de développement
npm run build    # Build de production
npm run preview  # Prévisualiser le build
```

## Congés (page admin)

La page `/admin/` permet d'ajouter et de supprimer des dates de congé, sans redéployer le site.

- `netlify/functions/` : API de lecture (`/api/conges`) et d'administration (`/api/admin/*`)
- Les dates sont stockées dans Netlify Blobs
- La connexion se fait avec Google (Better Auth, sans base de données). Seules les adresses de `ADMIN_EMAILS` ont accès.

Variables d'environnement à définir dans Netlify (redéployer après une modification) :

| Variable | Valeur |
| --- | --- |
| `ADMIN_EMAILS` | adresses Google autorisées, séparées par des virgules |
| `BETTER_AUTH_SECRET` | généré avec `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | client OAuth Google Cloud |

Dans Google Cloud, déclarer l'URI de redirection `https://taxi-gervais-85.fr/api/auth/callback/google`. La connexion ne fonctionne que sur ce domaine, pas sur les aperçus de déploiement.

`npm run dev` ne lance pas les fonctions.

## Déploiement

Le site est déployé sur [taxi-gervais-85.fr](https://taxi-gervais-85.fr)
