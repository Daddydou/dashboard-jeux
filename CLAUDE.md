# Dashboard Jeux — contexte pour Claude Code

Mes jeux sur un seul écran, pensé téléphone d'abord. Next.js 16 (App Router, React 19), Tailwind 3, Supabase, PWA, web-push, Vercel (déploiement automatique à chaque push sur `main`).
Version 3 (novembre 2026), réécrite de zéro. Fonctionnement détaillé : `README.md`.

## Commandes

- `npm run dev` · `npm run build` · `npm run lint` · `npx tsc --noEmit`
- `node --env-file=.env.local scripts/verif-rls.mjs` : vérifie que la clé publique ne peut que lire.
- Après un changement d'UI : lancer `npm run dev` et regarder en largeur téléphone (375 px) et ordinateur. En `next start` local la connexion échoue : le cookie est `secure` en production.

## Écrans

- `/` Accueil : tous les jeux dans l'ordre des réglages, du plus important au moins important (`components/GrilleJeux.tsx`). 1er = très grande tuile, 2e = tuile large (`CarteUne`), les suivants = tuiles carrées (`Tuile`). Un jeu avec `source_type` affiche son statut en direct. Rafraîchi toutes les 60 s (`AutoRefresh`).
- `/reglages` : ordre des jeux, fiche d'un jeu (`FeuilleJeu`), rappels push, statut des sources, déconnexion.
- Chaque page appelle `pageProtegee()` ; une lecture de `dashboard_games` qui échoue lève (`lib/donnees.ts`) → `app/error.tsx`.

## Statuts en direct (`lib/live/`)

- Contrat : `Live` dans `lib/live/types.ts` (ton, contexte, titre, chiffre, lignes, échéance, lien). Textes prêts à afficher, calculés côté serveur avec un `now` passé en argument.
- Sources (`SOURCES`) : `gametracker` (Pick + Bracket), `optipick` (Opti-Pick, app tennis), `ttfl` (TTFL Pick), `draftl1` (Draft L1), `coros` (Coros). `chargerLive(jeu, now)` lit une source avec 7 s de délai, mise en cache le temps d'un affichage ; une panne devient une note, jamais une exception.
- `gametracker.ts` : API Game Tracker en **GET uniquement**, clé `GAMETRACKER_PICKS_KEY` (secrète, jamais affichée ni journalisée), cache 60 s. Sans clé : repli sur `tn_bracket_externe_tournois`. Le bracket est invisible avant son verrouillage : tant que le 1er tour est ouvert, la tuile dit « bracket à vérifier », jamais « rien à faire ».
- `optipick.ts` : tables `tn_*` (lecture publique, clé anon). Mes picks = `tn_picks` sans `participant_id`. Tour regardé = le premier pas encore commencé (`tourAPicker`, pur, dans `tennis.ts`) ; tournois `running` et `upcoming` à 7 jours ; un côté dont tous les joueurs sont déjà pris ne compte pas.
- `ttfl.ts` : tables `ttfl_*` privées, **lues** avec la clé service-role côté serveur (colonnes minimales, aucune écriture). Soirée = date de New York. Compte 01 : `ttfl_picks` (pick réel) + `ttfl_projections` du dernier `ttfl_runs` de la soirée + `ttfl_envois` (saisie). Autres comptes : un envoi `confirme` = pick présent. Vainqueurs : `ttfl_vainqueurs_kt.cote` non nul = prono posé chez Thomas, comparé à `ttfl_vainqueurs_choix`.
- `draftl1.ts` : tables `ld_*` fermées, **lues** avec la clé service-role (mes listes de la prochaine journée, heure de verrou). `coros.ts` : prochaine séance `prevu` de `coros_plan`, même principe ; jamais « à faire », car une séance faite n'apparaît qu'après synchronisation.
- « Rien à faire » = aucune action ne m'attend sur les jeux suivis ; jamais « à jour », ambigu avec la fraîcheur des résultats. Un jeu sans source affiche « non suivi », une lecture ratée est signalée dans la phrase du haut.
- Verdict et Fantasy NBA (Game Tracker) n'ont pas de statut : l'API de Thomas ne donne que les picks tennis.
- Tuiles façon Windows Phone (`.grille` dans `app/globals.css`, cases carrées en unités `cqi`, 4 colonnes sur téléphone, 8 sur grand écran). Rien ne défile et la grille n'est jamais `dense` : l'ordre à l'écran est l'ordre d'importance.
- Couleur d'accent et photo de chaque tuile : `lib/theme.ts` (règles par source ou par nom du jeu ; photos Unsplash servies par leur CDN, teintées par `components/Photo.tsx`). Nouveau jeu sans règle : photo de plateau + sa couleur en base. `components/Terrain.tsx` n'est plus utilisé.

## Supabase partagé

- Projet `ubnkuwyqclrjckogldlc` **partagé** avec mes autres apps. Ce dashboard n'écrit que dans les objets préfixés `dashboard_` ; il lit `tn_*`, `ttfl_*`, `ld_*` et `coros_*` sans jamais y écrire.
- Migrations SQL idempotentes et numérotées dans `supabase/migrations/`. Me montrer le SQL avant de l'appliquer.
- Retirer un jeu = `actif = false` (rien n'est effacé).

## Sécurité

- Le navigateur n'écrit jamais dans Supabase. Toute écriture est une Server Action de `actions/jeux.ts` : `exigerSession()`, puis validation (`actions/validation.ts`), puis `supabaseAdmin()`. Une action renvoie `{ ok, erreur }`, elle ne lève pas.
- Le proxy (`proxy.ts`) ne fait que rediriger : la garde dans chaque action et chaque page est la vraie protection.
- Mot de passe unique (`APP_PASSWORD`) + cookie `dj_session` signé HMAC-SHA256 (`AUTH_SECRET`).
- `/api/cron/send-notifications` : exclue du proxy, protégée par `x-cron-secret` (`CRON_SECRET`), appelée toutes les 5 min par cron-job.org.
- Jamais de secret préfixé `NEXT_PUBLIC_`. Jamais commiter `.env*` (sauf `.env.example`).

## Heure : toujours Europe/Paris

- Tout passe par `lib/time.ts` (`maintenant()`, `partiesParis()`) et `lib/relatif.ts`. Jamais l'heure du serveur (UTC) ni celle du téléphone.

## Front

- Pages = composants serveur. Composants clients seulement pour l'interaction : `ListeJeux`, `FeuilleJeu`, `BoutonPush`, `AutoRefresh`, `EnregistrerSW`.
- Next 16 : `proxy.ts`, `cookies()` async, `searchParams` Promise, pas de `next lint`. React Compiler (ESLint) : pas de `setState` synchrone dans un `useEffect`, pas d'appel impur dans le rendu.
- Polices : Barlow et Barlow Condensed (`next/font/google`). Couleurs dans `tailwind.config.ts`.

## Je suis débutant

- Réponds-moi toujours en français.
- Explique simplement ce que tu fais et pourquoi.
- Demande avant toute suppression de fichier ou modification touchant Supabase en écriture (données, migrations, fonctions).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
