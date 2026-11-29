# NFL Roster: End-Term Project

**Live application:** https://louayziani.github.io/nfl-roster-final/
**GitHub repository:** https://github.com/LouayZiani/React-Fall-2026/tree/main/Endterm

An NFL app built in React. Browse 190+ players with server-side search, filters and pagination, pick your favorite team and get a live countdown to its next game, write private scouting reports with an uploaded image, and make virtual-coin predictions that are settled automatically from the real final score.

> The coins are virtual. There is no real money anywhere in the app.

## Features

| Area | What it does |
|---|---|
| **Favorite team** | After login you pick a team (logos from ESPN). The logo shows on your profile and in the navbar. Guests can pick one too (saved on the device). |
| **Home** | Next game of your team: both logos, kickoff in your local time, stadium, TV, a ticking countdown, live score while the game is on, and the next 3 games. |
| **Players (primary entity)** | 197 players. API-level search (debounced), **5 filters** (team, position, conference, experience, age), 5 sort fields, pagination with page size 12/24/48. Everything is in the URL (`useSearchParams`). |
| **Player details** | 9 fields, headshot, compare link, and your own scouting reports on that player. |
| **Scouting reports (secondary entity, full CRUD)** | Private reports with player, grade, overview, strengths, weaknesses, bottom line, NFL comparison and an uploaded image. Every report links to the player page. |
| **Predictions (third resource)** | Pick the winner of an upcoming game, stake coins, optionally choose a "player to watch" from the players API. Placing, cancelling (refund) and settling run in Firestore transactions. Settlement reads the final score from ESPN and pays out. |
| **Profile** | Team, email, coins, record, accuracy, net coins, report count, average grade, latest activity. |
| **Dashboard** | 6 calculated statistics, 3 breakdowns, team/position filters, every bar links to the matching players. |
| **Auth** | Firebase email/password + Google, persistent session, protected routes, password rules (8+ chars, a number, a special character, confirmation). |
| **PWA** | Installable, service worker with 3 caching strategies, offline page, online/offline indicator, update prompt. |

Pages: Home, About, Login, Signup, Players, Player details, Dashboard, Scouting reports (list/form/detail), Predictions, Profile, Choose team, Offline, 404 (plus Teams, Team details, Compare, Random player).

## Setup

```bash
npm install
cp .env.example .env.local     # then fill in the Firebase values
npm run dev
```

### Environment variables

| Name | Meaning |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | |
| `VITE_FIREBASE_PROJECT_ID` | |
| `VITE_FIREBASE_STORAGE_BUCKET` | |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | |
| `VITE_FIREBASE_APP_ID` | |
| `VITE_BASE` *(optional)* | URL path the app is hosted under. Default `/nfl-roster-redux/` (GitHub Pages repo name). |

### Firebase setup (one time)

1. **Authentication**: enable *Email/Password* and *Google*. Add your deployed domain (for example `louayziani.github.io`) under *Authorized domains*.
2. **Firestore Database**: create it (production mode), then paste `firestore.rules` into the *Rules* tab and publish. The rules let a signed-in user read and write only `users/{their own uid}/**`.
3. Firebase Storage is **not** needed. Report images are shrunk in the browser (max 900 px, about 300 KB) and stored inside the Firestore document.

### Deploy (GitHub Pages)

```bash
npm run deploy      # builds and publishes dist/ with gh-pages
```

Environment variables are baked in at build time, so run the deploy from a machine that has `.env.local`.

## API documentation

### 1. Players: simulated REST API (`src/api/playersApi.js`)

All functions return Promises, wait 0.3 to 1 second, and fail 5% of the time on purpose. Data is the public roster file (`public/api/public/players.json`, served through the service worker) with edits kept in localStorage.

| Operation | Parameters |
|---|---|
| `GET /players` | `search`, `team`, `position`, `conference` (AFC/NFC), `experience` (`0-1`, `2-4`, `5-9`, `10+`), `age` (`21-24`, `25-28`, `29-32`, `33+`), `sort` (`name`, `age`, `experience`, `number`, `weight`), `page`, `pageSize` (12/24/48). Returns `{ players, total, totalPages, page, pageSize }`. |
| `GET /players/:id` | Returns one player or a `404` error. |
| `POST /players` | Adds a player. |
| `GET /players/random`, `/players/options` | Random id, id + name list. |
| `GET /teams`, `/teams/:slug`, `/stats?team=&position=` | Team summaries, one roster, dashboard statistics (computed in the API layer). |

### 2. NFL data: ESPN public API (`src/api/espnApi.js`)

No key needed. These are ESPN's unofficial public endpoints, so they can change without notice.

| Request | Used for |
|---|---|
| `GET https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams` | 32 teams with logos and colors (team picker, logos everywhere) |
| `GET .../teams/{id}/schedule?season=YYYY&seasontype=2` (and `3` for playoffs) | Next game and countdown on the home page |
| `GET .../scoreboard?limit=100&dates=YYYYMMDD-YYYYMMDD` | League games of the next 14 days; final scores for settlement |

Logos fall back to `https://a.espncdn.com/i/teamlogos/nfl/500/{abbr}.png`, and the team list falls back to `src/data/nflTeams.js` if ESPN is unreachable.

### 3. Per-user data: Firestore (`src/api/userApi.js`)

```
users/{uid}                       { email, favoriteTeamId, bankroll, createdAt }
users/{uid}/reports/{reportId}    { title, playerId, playerName, playerTeam, playerPosition, grade,
                                    overview, strengths[], weaknesses[], bottomLine, comparison,
                                    imageData, createdAt, updatedAt }
users/{uid}/predictions/{gameId}  { gameId, kickoff, home{}, away{}, pickSide, stake, keyPlayerId,
                                    keyPlayerName, note, status, payout, finalScore, createdAt, settledAt }
```

Full typedefs are in `src/models/schemas.js`.

**Scouting report grade.** The report layout (overview, strengths, weaknesses, bottom line, grade, comparison) follows public draft reports such as NFL.com's prospect profiles. The grade runs 4.00 to 8.00 and the labels (for example "Average backup or special-teamer" around 5.6 to 5.99, "Pro Bowl to All-Pro talent" from 7.0) are approximate bands based on published NFL.com grades, not an official scale.

**Prediction rules.** Minimum stake 10 coins, stake is taken immediately. Right pick pays stake × 1.9, wrong pick pays 0, a tie returns the stake. One prediction per game (the document id is the game id). Predictions lock at kickoff. Settlement starts 3.5 hours after kickoff and reads the final score from ESPN. Because the settle transaction re-checks the status, two tabs can never pay the same prediction twice.

## Architecture

```
src/
  api/          playersApi (simulated REST), espnApi (ESPN), userApi (Firestore), apiError
  services/     service.js (the only thing the store imports), imageService, guestPrefs
  features/     Redux Toolkit: players, teams, stats, nfl, profile, reports, predictions
                (each = slice + thunks + selectors)
  store/        configureStore, thunkUtils (retry, freshness, error shape), userActions
  hooks/        usePlayers, useNfl, useProfile, useFavoriteTeam, useReports, usePredictions,
                useCountdown, useDebouncedValue, useDocumentTitle
  pages/        one component per file (13 lazy-loaded)
  components/   cards, forms, TeamLogo, NextGameCard, Countdown, ProtectedRoute, TeamGate ...
  context/      AuthContext (Firebase auth state)
  utils/        pure logic: predictions (settlement), validators, format
  models/       schemas.js (data models and constants)
```

- **Layers:** components render and handle clicks → hooks read selectors and dispatch thunks → thunks call `services/service.js` → api modules do the I/O. Components never touch `localStorage`, Firestore or `fetch`.
- **State:** server data and per-user data are in Redux Toolkit. Auth stays in `AuthContext`. Form fields, open/closed panels and search box text are local state. Search, filters, sort and page are in the URL.
- **Stale responses:** every cache entry stores the `requestId` of its latest request and ignores answers from older ones. Every thunk has a `condition` that skips duplicate or fresh requests (5 min for games, 24 h for the team list).
- **Switching accounts:** `AuthContext` dispatches `userChanged(uid)` before it updates the user. The profile, reports and predictions slices reset on it, so one user never sees another user's data, and a late response for the previous user is dropped.
- **Custom hooks (9):** `useDebouncedValue` (debounce), `usePlayers` / `usePlayer` / `useStats` / `useTeam(s)` (data fetching with loading, error, data), `useNflTeams`, `useTeamGames`, `useUpcomingGames`, `useCountdown`, and the business-logic hooks `useFavoriteTeam`, `usePredictions`, `useReports`, `useProfile`.
- **Routing:** nested routes with a shared layout, dynamic routes (`/players/:id`, `/scouting/:id/edit`), lazy loading with `React.lazy` + `Suspense` for 13 pages, a custom 404, `ProtectedRoute` for private pages and `TeamGate` that sends a logged-in user without a team to `/choose-team`.

## PWA and offline

- `public/manifest.webmanifest` (name, icons, `standalone`) and a service worker generated at build time from `scripts/sw.template.js`.
- **Cache-first:** app shell, built JS/CSS, icons.
- **Network-first:** roster JSON and ESPN API responses. Offline you get the last copy.
- **Cache-first + background refresh:** team logos from ESPN's image CDN.
- Navigations fall back to the cached app shell, `/offline` and `offline.html` are the dedicated offline pages.
- Firestore keeps its own IndexedDB cache, so data you already loaded stays readable offline. Writes (saving a report, placing a prediction) need a connection and say so.
- The status bar shows online/offline, cached-data use, the install button and update prompt.

To test on the deployed site: open it, wait for the first load to finish, install it, switch the browser to offline (DevTools → Network → Offline), then navigate and reload. Reconnect and check the indicator turns green.

## Known limits

- ESPN's API is unofficial. If it fails, the app still shows the team list and logos, but the countdown and the predictions list need ESPN.
- Coins are stored on the user's own Firestore profile, so a determined user could edit their own balance with the Firebase SDK. Fine for a virtual game, not for real stakes.
- Images live in Firestore (about 300 KB each) because Firebase Storage needs a paid plan for new projects. For a production app, use Storage.
- Between seasons (roughly March to August) the home page shows an "no upcoming games" state.
