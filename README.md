# Mes jeux

Mes jeux sur un seul écran, pensé pour le téléphone : ce qui m'attend ce
soir sur mes jeux principaux, et un raccourci vers tous les autres.
Mono-utilisateur, protégé par un mot de passe, installable (PWA).

## L'accueil

Les jeux sont rangés du plus important au moins important : le premier a une
très grande tuile, le deuxième une tuile large, les suivants une tuile carrée.
Certains affichent leur statut en direct. Un appui ouvre directement le bon écran.

| Jeu | Ce que montre la tuile | D'où vient l'info |
|---|---|---|
| Pick + Bracket | Pour chaque tournoi : tour ouvert, mes picks posés (ex. 2/2), heure de verrou, classement. Avant le premier match : « bracket à vérifier », car Game Tracker cache les brackets jusqu'au verrouillage | API Game Tracker (lecture seule, clé `GAMETRACKER_PICKS_KEY`) |
| Opti-Pick | Pour chaque tournoi importé (en cours ou qui commence dans la semaine) : le prochain tour pas encore commencé, picks préparés ou réservés ; ouvre l'écran Picks du bon tournoi | Tables `tn_*` de l'app tennis |
| TTFL Pick | Soirée du jour (date de New York) : pick réel du compte 01, sa projection, l'heure du match et sa saisie sur le site ; pour les autres comptes, seulement si un pick est présent ; pronos vainqueurs de la prochaine soirée posés chez Thomas (et s'ils diffèrent de ton choix) ; dernier score du compte 01 | Tables `ttfl_*` (moteur, robot, vainqueurs) |
| Draft L1 | Mes listes de la prochaine journée (prêtes ou non) et l'heure de verrouillage | Tables `ld_*` |
| Coros | La prochaine séance prévue | Table `coros_plan` |

Étiquette : le temps restant sur fond jaune balle quand quelque chose est à
faire, sur fond rouge quand ça presse (moins de 2 h, ou un échec du robot),
sinon **rien à faire** (aucune action
n'attend ; cela ne dit rien de la fraîcheur des résultats). Les jeux sans
statut portent la mention « non suivi ». La phrase du haut compte ce
qui m'attend.

Les autres jeux (Verdict NBA, Fantasy NBA, Zip) sont de simples raccourcis.

## Les réglages

- **Mes jeux** : ordre (flèches), fiche d'un jeu (nom, adresse, icône,
  couleur, statut en direct, note, rappel), ajout, retrait (le jeu est seulement
  désactivé en base, rien n'est effacé).
- **Rappels** : activer les notifications sur l'appareil ; un rappel par jeu,
  à heure fixe, chaque jour ou chaque semaine, avec dates de début et de fin.
- **Statuts en direct** : ce que chaque carte sait lire, et si la clé Game
  Tracker manque.

## Code

| Chemin | Rôle |
|---|---|
| `app/page.tsx` | Accueil |
| `app/reglages/page.tsx` | Réglages |
| `lib/live/` | Statut en direct (un fichier par source) |
| `components/GrilleJeux.tsx`, `CarteUne.tsx`, `Tuile.tsx` | Tuiles de l'accueil |
| `components/ListeJeux.tsx`, `FeuilleJeu.tsx`, `BoutonPush.tsx` | Réglages |
| `actions/` | Server Actions (toutes les écritures) et leur validation |
| `auth/`, `proxy.ts` | Mot de passe, cookie signé, gardes |
| `app/api/push/subscribe`, `app/api/cron/send-notifications` | Abonnement push et envoi des rappels |
| `lib/time.ts`, `lib/relatif.ts` | Heure de Paris et dates en français |
| `public/sw.js` | Service worker : push + mode hors connexion |

## Variables d'environnement

Modèle commenté : `.env.example`. Sur Vercel : Settings → Environment Variables.

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase, lecture |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** : écritures, et lecture des tables TTFL |
| `APP_PASSWORD`, `AUTH_SECRET` | Connexion |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Notifications push |
| `CRON_SECRET` | Protège la route cron |
| `GAMETRACKER_PICKS_KEY` | **Secret**, facultatif : statut détaillé de Pick + Bracket |
| `DASHBOARD_FAKE_NOW` | Local uniquement : heure simulée pour tester les rappels |

## Rappels push

cron-job.org appelle toutes les 5 minutes `GET /api/cron/send-notifications`
avec l'en-tête `x-cron-secret`. La route envoie les rappels dont l'heure
(Paris) est passée depuis moins de 15 minutes, une seule fois par jour (ou
par semaine), à tous les appareils abonnés.

```bash
curl -H "x-cron-secret: <CRON_SECRET>" https://dashboard-jeux.vercel.app/api/cron/send-notifications
```

## Commandes

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
npx tsc --noEmit
```
