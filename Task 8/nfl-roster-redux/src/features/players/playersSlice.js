import { createSlice, createEntityAdapter } from '@reduxjs/toolkit';
import { errorFrom } from '../../store/thunkUtils';
import {
  listKey,
  fetchPlayers,
  fetchPlayerById,
  addPlayer,
  fetchPlayerOptions,
} from './playersThunks';
import { fetchTeamBySlug } from '../teams/teamsThunks';

// Normalised store: every player lives here ONCE, whichever screen loaded it.
// Lists and team pages only keep arrays of ids.
export const playersAdapter = createEntityAdapter();

const emptyList = {
  status: 'idle', // idle | loading | succeeded | failed
  ids: [],
  total: 0,
  totalPages: 1,
  page: 1,
  error: null,
  requestId: null, // id of the latest request for this key; older responses are ignored
  fetchedAt: null,
  version: 0,
};

const initialState = playersAdapter.getInitialState({
  lists: {},     // { [listKey]: entry }
  details: {},   // { [id]: { status, error, requestId } }
  options: { status: 'idle', items: [], error: null, requestId: null, fetchedAt: null, version: 0 },
  mutation: { status: 'idle', error: null }, // addPlayer
  version: 0,    // bumped after every mutation. Cached data from an older version counts as stale.
});

const playersSlice = createSlice({
  name: 'players',
  initialState,
  reducers: {
    resetMutation(state) {
      state.mutation = { status: 'idle', error: null };
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- list ----------
      .addCase(fetchPlayers.pending, (state, action) => {
        const key = listKey(action.meta.arg.filters);
        state.lists[key] = {
          ...(state.lists[key] ?? emptyList),
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
          version: state.version,
        };
      })
      .addCase(fetchPlayers.fulfilled, (state, action) => {
        const entry = state.lists[listKey(action.meta.arg.filters)];
        if (!entry || entry.requestId !== action.meta.requestId) return; // stale response
        const { players, total, totalPages, page, fetchedAt } = action.payload;
        playersAdapter.upsertMany(state, players);
        Object.assign(entry, { status: 'succeeded', ids: players.map((p) => p.id), total, totalPages, page, fetchedAt });
      })
      .addCase(fetchPlayers.rejected, (state, action) => {
        const entry = state.lists[listKey(action.meta.arg.filters)];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'failed';
        entry.error = errorFrom(action);
      })

      // ---------- details ----------
      .addCase(fetchPlayerById.pending, (state, action) => {
        state.details[action.meta.arg.id] = { status: 'loading', error: null, requestId: action.meta.requestId };
      })
      .addCase(fetchPlayerById.fulfilled, (state, action) => {
        const entry = state.details[action.meta.arg.id];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        playersAdapter.upsertOne(state, action.payload);
        entry.status = 'succeeded';
      })
      .addCase(fetchPlayerById.rejected, (state, action) => {
        const entry = state.details[action.meta.arg.id];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'failed';
        entry.error = errorFrom(action);
      })

      // ---------- mutation ----------
      .addCase(addPlayer.pending, (state) => {
        state.mutation = { status: 'loading', error: null };
      })
      .addCase(addPlayer.fulfilled, (state, action) => {
        state.mutation = { status: 'succeeded', error: null };
        playersAdapter.upsertOne(state, action.payload); // detail page can render instantly
        state.version += 1;                              // every cached list/options entry is now stale
      })
      .addCase(addPlayer.rejected, (state, action) => {
        state.mutation = { status: 'failed', error: errorFrom(action) };
      })

      // ---------- options (Compare dropdowns) ----------
      .addCase(fetchPlayerOptions.pending, (state, action) => {
        Object.assign(state.options, {
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
          version: state.version,
        });
      })
      .addCase(fetchPlayerOptions.fulfilled, (state, action) => {
        if (state.options.requestId !== action.meta.requestId) return;
        Object.assign(state.options, { status: 'succeeded', ...action.payload });
      })
      .addCase(fetchPlayerOptions.rejected, (state, action) => {
        if (state.options.requestId !== action.meta.requestId) return;
        state.options.status = 'failed';
        state.options.error = errorFrom(action);
      })

      // ---------- cross-slice ----------
      // A team page returns full player records. Store them here once instead of duplicating them in the teams slice.
      .addCase(fetchTeamBySlug.fulfilled, (state, action) => {
        playersAdapter.upsertMany(state, action.payload.groups.flatMap((g) => g.players));
      });
  },
});

export const { resetMutation } = playersSlice.actions;
export default playersSlice.reducer;
