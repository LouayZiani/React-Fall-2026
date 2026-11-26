import { createSlice } from '@reduxjs/toolkit';
import { errorFrom } from '../../store/thunkUtils';
import { fetchStats, statsKey } from './statsThunks';
import { addPlayer } from '../players/playersThunks';

const emptyEntry = { status: 'idle', data: null, error: null, requestId: null, fetchedAt: null, version: 0 };

const statsSlice = createSlice({
  name: 'stats',
  initialState: { byKey: {}, version: 0 },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state, action) => {
        const key = statsKey(action.meta.arg.filters);
        state.byKey[key] = {
          ...(state.byKey[key] ?? emptyEntry),
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
          version: state.version,
        };
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        const entry = state.byKey[statsKey(action.meta.arg.filters)];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        Object.assign(entry, { status: 'succeeded', ...action.payload });
      })
      .addCase(fetchStats.rejected, (state, action) => {
        const entry = state.byKey[statsKey(action.meta.arg.filters)];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'failed';
        entry.error = errorFrom(action);
      })
      // Mutation refresh: adding a player changes the numbers, so mark everything stale.
      .addCase(addPlayer.fulfilled, (state) => {
        state.version += 1;
      });
  },
});

export default statsSlice.reducer;
