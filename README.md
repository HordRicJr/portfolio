# Portfolio d'ASSOUN Akomagni Kodjovi Rodrigue

Site personnel bilingue (français et anglais). L'identité vient du wax de Lomé : chaque projet a son propre pagne, un motif SVG dessiné d'après ce que fait le projet.

## Démarrer

```bash
npm install
cp .env.example .env.local
npm run db:seed
npm run dev
```

Si `.env.local` contient `TURSO_DATABASE_URL`, le site local lit et écrit dans cette base. Retirez la variable pour travailler sur `data/portfolio.db`.

## Où modifier quoi

| Quoi | Où |
| --- | --- |
| Projets | `src/content/projects.ts` |
| Événements | `src/content/events.ts` |
| Expérience, formation, distinctions, engagement, compétences | `src/content/profile.ts` |
| Textes de l'interface | `src/messages/fr.json` et `en.json` |
| Motifs des pagnes | `src/components/cloth/motifs.tsx`, puis `npm run wax` |
| Couleurs et mise en page | `src/app/[lang]/site.css` |
| CV (PDF) | `public/cv/`, ou `/admin` |
| Photos et certificats | `/admin` |

Le profil, les projets et les événements sont servis depuis la base. Après une modification dans `src/content` :

```bash
npm run db:sync              # montre les différences
npm run db:sync -- --apply   # les écrit
```

Ajoutez `--keep-cv` pour garder les liens des CV tant que le site en ligne ne contient pas les fichiers de `public/cv/`.

La synchronisation compare par `slug` et remplace les textes modifiés depuis `/admin` pour ces lignes. Elle ne touche ni aux lignes ajoutées depuis `/admin`, ni aux rendez-vous, photos et certificats. Si la base est injoignable, le site affiche le contenu de `src/content`.

## Adresses

- `/` en français, `/en` en anglais
- `/projects/<slug>` et `/en/projects/<slug>`
- `/admin` pour l'administration

L'administration (`src/components/admin`) ajoute, modifie, masque et supprime les certificats, photos, projets et événements, change les textes et les CV, et gère les rendez-vous : confirmer, annuler, fermer des jours ou des heures. Chaque liste est décrite dans `collections.ts` ; `Collection.tsx` et `Editor.tsx` en tirent la page et le formulaire. Un champ anglais laissé vide reprend le français. Les photos sont réduites dans le navigateur avant l'envoi, car Vercel refuse les requêtes de plus de 4,5 Mo. Les certificats en PDF sont dessinés dans la page par pdf.js (`src/components/PdfPages.tsx`), chargé seulement quand un PDF approche de l'écran. Un bandeau jaune signale une base locale. Sans `BLOB_READ_WRITE_TOKEN`, les fichiers vont dans `public/uploads`.

Les pages publiques sont mises en cache 5 minutes et rafraîchies après chaque modification dans l'admin.

## Les images des pagnes

Les motifs sont dessinés dans le code, mais le visiteur reçoit des images légères, dans `public/wax`. Après un changement dans `src/components/cloth`, lancer `npm run wax` pour les refaire : `npm test` échoue si elles ne sont plus à jour.

La vignette d'un certificat PDF est dessinée une fois par le serveur (`/api/files/cover`), puis gardée en cache. Si le serveur n'y arrive pas, le navigateur la dessine.

## Le vol et le pagne à votre nom

- `src/components/site/Flight.tsx` : l'avion qui monte à mesure qu'on lit l'accueil. Les étapes sont listées dans `src/app/[lang]/page.tsx`.
- `src/components/site/NameCloth.tsx` : un pagne qui épelle le nom complet du visiteur. Chaque lettre a son dessin (`src/components/cloth/alphabet.tsx`, mots dans `nameCloth.alphabet` des fichiers de textes), une étoile sépare les mots et `src/components/cloth/NamePrint.tsx` imprime le tissu. Rien n'est envoyé au serveur.
- `src/components/site/Wishes.tsx` : les vœux. Du 24 au 31 décembre, un cadeau emballé dans un pagne ; du 1er au 15 janvier, une carte d'embarquement pour la nouvelle année (`NewYearPass.tsx`). Les dates sont dans `src/lib/feasts.ts`, à l'heure de Lomé, et le changement se fait aussi sur une page déjà ouverte. Les prénoms d'un message envoyé restent après le `#` de l'adresse, donc le serveur ne les reçoit pas. Pour voir les vœux avant l'heure, en local seulement : `/?fete=annee-2027` ou `/?fete=noel-2026`.
- `src/components/site/BoardingPass.tsx` : la carte d'embarquement affichée après une demande de rendez-vous, avec le pagne du visiteur, une image à télécharger et un fichier d'agenda (`src/lib/calendar.ts`). Ses numéros viennent de la réservation (`src/lib/boardingPass.ts`) : la référence est aussi dans les e-mails et dans l'admin, et le code-barres PDF417 suit le format IATA. La mise en page est décrite une fois dans `src/lib/passLayout.ts`, puis dessinée en SVG et en image (`PassCard.tsx`). La ville saisie ne sert qu'à la carte.

## Vérifier

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Déployer sur Vercel

Variables d'environnement :

- `ADMIN_PASSWORD` et `AUTH_SECRET` : obligatoires, la connexion admin est refusée en production sans elles
- `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` : base de données
- `BLOB_READ_WRITE_TOKEN`, `BLOB_ACCESS` : fichiers envoyés depuis l'admin
- `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `CONTACT_EMAIL` : e-mails de rendez-vous
- `NEXT_PUBLIC_SITE_URL` : à renseigner si le site a son propre domaine
