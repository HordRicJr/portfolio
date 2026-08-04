# ASSOUN Portfolio

Portfolio narratif d'ASSOUN Akomagni Kodjovi Rodrigue — Made in Africa × aviation × art Yoruba × IA.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Drizzle ORM + libSQL (SQLite local / Turso en prod)
- Lucide icons (aucun emoji UI)
- i18n FR/EN

## Démarrage

```bash
npm install
npm run db:seed
npm run dev
```

Admin: `/admin` — mot de passe via `ADMIN_PASSWORD` (défaut local: voir `.env.example`).

## Déploiement Vercel

1. Créer une DB Turso gratuite
2. Renseigner `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `AUTH_SECRET`, `ADMIN_PASSWORD`
3. Optionnel: `RESEND_API_KEY` + `CONTACT_EMAIL` pour les RDV
