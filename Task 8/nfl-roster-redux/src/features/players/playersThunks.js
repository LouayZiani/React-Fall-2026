import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchPlayers as apiFetchPlayers,
  fetchPlayer as apiFetchPlayer,
  createPlayer as apiCreatePlayer,
  fetchPlayerOptions as apiFetchPlayerOptions,
  fetchRandomPlayerId as apiFetchRandomPlayerId,
} from '../../services/service';
import { isFresh, toRejection, withRetry } from '../../store/thunkUtils';

// One cache entry per unique combination of URL filters.
export const listKey = (f = {}) =>
  JSON.stringify([
    (f.search ?? '').trim().toLowerCase(),
    f.team ?? '',
    f.position ?? '',
    f.sort ?? 'name',
    f.page ?? 1,
  ]);

// ---- 1) LIST FETCH --------------------------------------------------------
// `condition` runs before `pending`. Returning false cancels the thunk entirely,
// so no request is made and no action is dispatched.
export const fetchPlayers = createAsyncThunk(
  'players/fetchList',
  async ({ filters }, { rejectWithValue }) => {
    try {
      const data = await withRetry(() => apiFetchPlayers(filters));
      return { ...data, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ filters, force }, { getState }) => {
      if (force) return true;
      const { lists, version } = getState().players;
      const entry = lists[listKey(filters)];
      if (!entry) return true;
      if (entry.status === 'loading') return false; // identical request already in flight
      const upToDate = entry.version === version && isFresh(entry.fetchedAt);
      return !(entry.status === 'succeeded' && upToDate);
    },
  }
);

// ---- 2) DETAILS FETCH -----------------------------------------------------
export const fetchPlayerById = createAsyncThunk(
  'players/fetchById',
  async ({ id }, { rejectWithValue }) => {
    try {
      return await withRetry(() => apiFetchPlayer(id));
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ id, force }, { getState }) => {
      if (force) return true;
      const { entities, details } = getState().players;
      if (entities[Number(id)]) return false; // already loaded (from a list, a team page, or an add)
      return details[id]?.status !== 'loading';
    },
  }
);

// ---- 3) MUTATION ----------------------------------------------------------
// No retry here on purpose: retrying a write can create duplicates. The form shows the
// error and the user decides.
export const addPlayer = createAsyncThunk(
  'players/add',
  async (data, { rejectWithValue }) => {
    try {
      return await apiCreatePlayer(data);
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  }
);

// ---- extra reads ----------------------------------------------------------
export const fetchPlayerOptions = createAsyncThunk(
  'players/fetchOptions',
  async (_arg, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => apiFetchPlayerOptions());
      return { items, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ force } = {}, { getState }) => {
      if (force) return true;
      const { options, version } = getState().players;
      if (options.status === 'loading') return false;
      return !(options.status === 'succeeded' && options.version === version && isFresh(options.fetchedAt));
    },
  }
);

// One-shot operation: the result is consumed right away by the /random route,
// so it deliberately has no cached state.
export const fetchRandomPlayerId = createAsyncThunk(
  'players/fetchRandomId',
  async (_arg, { rejectWithValue }) => {
    try {
      return await withRetry(() => apiFetchRandomPlayerId());
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  }
);
