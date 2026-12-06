# Agence CONCAM — site officiel

Site vitrine et tableau de bord de l'Agence CONCAM SARL (Communication et Press, Kaloum, Conakry).

## Stack

- Front-end : React 19, Vite, Tailwind CSS 4
- Serveur : Express — API sous `/api`, fichiers téléversés sous `/uploads`
- Base de données : PostgreSQL (Neon). Le schéma et les données de démonstration sont créés au
  premier démarrage ; les fichiers téléversés sont stockés dans la base.
- Authentification administrateur : Argon2id et session JWT httpOnly

## Lancer en local

Prérequis : Node.js 20 ou plus.

1. `bun install` (ou `npm install`)
2. Copier `.env.example` vers `.env` et renseigner au minimum `DATABASE_URL`
3. `bun run dev`, puis ouvrir http://localhost:3000

## Production

```
bun run build                                # construit le front-end dans dist/
NODE_ENV=production bun run start            # sert dist/ et l'API (PORT facultatif, 3000 par défaut)
```

### Déploiement sur Vercel

Le dépôt se déploie tel quel : `vercel.json` dirige `/api`, `/uploads`, `sitemap.xml` et
`robots.txt` vers la fonction `api/index.ts`, le reste est servi par le CDN.
Variables à définir sur Vercel : `DATABASE_URL`, `SESSION_SECRET` et `APP_URL` (adresse publique).

## Premier compte administrateur

Tant qu'aucun compte n'existe, `/admin` propose de créer le premier administrateur, et n'importe
qui peut le faire. Définir `ADMIN_BOOTSTRAP_PASSCODE` avant la mise en ligne, ou créer le compte
immédiatement après le déploiement.

## Vérifications

- `bun run lint` : vérification des types TypeScript
- `node --import tsx --test src/shared/utils.test.ts` : tests unitaires
