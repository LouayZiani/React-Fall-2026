## State management: Redux Toolkit


**Live application:** [https://louayziani.github.io/nfl-roster-redux/]

**GitHub repository:** [https://github.com/LouayZiani/React-Fall-2026/tree/main/Task%208]

All server data (players, teams, stats) lives in a Redux Toolkit store. Authentication stays in `AuthContext` because Firebase already owns that state, and temporary UI state (form fields, mobile menu, image-load failures, the search box text while typing) stays local in components. The URL is still the source of truth for search, filters, sort and page, so I don't copy those into Redux.

### Folder layout

```
src/
  store/store.js            configureStore + the 3 reducers
  store/thunkUtils.js       withRetry, error shaping, freshness check
  features/players/         playersSlice, playersThunks, playersSelectors
  features/teams/           teamsSlice, teamsThunks, teamsSelectors
  features/stats/           statsSlice, statsThunks, statsSelectors
  hooks/usePlayers.js       custom hooks: the only place components touch useSelector/useDispatch for data
  hooks/useDebouncedValue.js
  services/service.js       API service layer (unchanged)
  api/playersApi.js         simulated API + localStorage + service worker aware fetch (unchanged)
```

Components never import slices or thunks. They call hooks, the hooks dispatch thunks and read selectors, the thunks call `services/service.js`.

### Slices

| Slice | What it holds |
|---|---|
| `players` | Normalised players (`createEntityAdapter`), cached list results per URL-filter combination (ids only), per-id detail status, compare-dropdown options, add-player mutation status, and a `version` counter |
| `teams` | Team summaries and per-team pages (stores player ids and stats only) |
| `stats` | Dashboard/home stats cached per team + position filter |

A player object is stored once in `players.entities`. Lists and team pages only keep ids, so there's no duplicated state, and a detail page opened from a list needs no request.

### Thunks (`createAsyncThunk`)

| Thunk | Type |
|---|---|
| `fetchPlayers` | list fetch |
| `fetchPlayerById` | details fetch |
| `addPlayer` | mutation |
| `fetchPlayerOptions`, `fetchTeamSummaries`, `fetchTeamBySlug`, `fetchStats`, `fetchRandomPlayerId` | other reads |

Every slice handles `pending` / `fulfilled` / `rejected` in `extraReducers`.

- **Loading / errors / empty:** each cache entry has `status` (`idle | loading | succeeded | failed`) and an `error` of `{ message, status }`. The thunks use `rejectWithValue` because the default serializer would drop `status`, and the UI needs it to show NotFound on 404 vs a retry button on 500. Empty results are a successful response with an empty array, shown by the existing empty state.
- **Retries:** `withRetry` retries once on network errors and 5xx. 404s are never retried. The mutation is not retried automatically (could duplicate a write), the form just shows the error. Every error screen has a "Try again" button that dispatches the thunk with `force: true`.
- **Stale requests:** each entry stores the `requestId` of its latest request. In `fulfilled`/`rejected` I ignore any response whose `meta.requestId` doesn't match, so an old response can't overwrite newer data. Since every URL-filter combination has its own cache entry, a slow response for an old search can't replace the current one either.
- **No unnecessary requests:** every read thunk has a `condition` that skips the request when the same one is already loading, or when cached data is fresh (5 min, same as the old React Query setting) and not invalidated.
- **Refresh after mutations:** `addPlayer.fulfilled` upserts the new player and bumps `version` in the `players`, `teams` and `stats` slices. Cached entries carry the version they were fetched at, so they count as stale and the hooks refetch. The old data stays on screen while that happens.

### Selectors

Plain: `selectPlayerEntityById`, `selectPlayerEntities` (from the entity adapter), `selectListEntry`, `selectDetailEntry`, `selectStatsEntry`, `selectTeamSummaries`.

Memoized with `createSelector`:
- `selectPlayersForList`: turns a list's stored ids into player objects.
- `selectCompareOptions`: builds the "Name (POS, Team)" dropdown labels once per options change.
- `selectTeamView`: joins a team's stored ids with the player entities into the shape `TeamDetail` renders.

### Search, URL, debounce

The search box is local state, so typing is instant. `useDebouncedValue` (400 ms) pushes the value into the `q` URL param, which is what the list request is keyed on. Team, position, sort and page also live in the URL, so links, refresh and back/forward still work. Changing any filter resets the page.

### What stayed the same

Firebase auth + `ProtectedRoute`, all routes and lazy loading, PWA install, the service worker and offline fallback (`api/playersApi.js` still does the same-origin fetch + localStorage fallback), and add-player CRUD all work as before. React Query was removed since Redux Toolkit is now the only data layer.
