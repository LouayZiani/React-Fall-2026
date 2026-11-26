import { createSlice } from '@reduxjs/toolkit';
import { errorFrom } from '../../store/thunkUtils';
import { fetchTeamSummaries, fetchTeamBySlug } from './teamsThunks';
import { addPlayer } from '../players/playersThunks';

const initialState = {
  summaries: { status: 'idle', items: [], error: null, requestId: null, fetchedAt: null, version: 0 },
  // Team pages keep only player IDS in `groups`. The player objects live in the players slice.
  details: {}, // { [slug]: { status, data: { name, slug, stats, groups: [{ position, ids }] }, error, requestId, fetchedAt, version } }
  version: 0,
};

const teamsSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ---------- summaries ----------
      .addCase(fetchTeamSummaries.pending, (state, action) => {
        Object.assign(state.summaries, {
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
          version: state.version,
        });
      })
      .addCase(fetchTeamSummaries.fulfilled, (state, action) => {
        if (state.summaries.requestId !== action.meta.requestId) return;
        Object.assign(state.summaries, { status: 'succeeded', ...action.payload });
      })
      .addCase(fetchTeamSummaries.rejected, (state, action) => {
        if (state.summaries.requestId !== action.meta.requestId) return;
        state.summaries.status = 'failed';
        state.summaries.error = errorFrom(action);
      })

      // ---------- one team ----------
      .addCase(fetchTeamBySlug.pending, (state, action) => {
        const { slug } = action.meta.arg;
        state.details[slug] = {
          ...(state.details[slug] ?? { data: null, fetchedAt: null }),
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
          version: state.version,
        };
      })
      .addCase(fetchTeamBySlug.fulfilled, (state, action) => {
        const entry = state.details[action.meta.arg.slug];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        const { fetchedAt, groups, ...team } = action.payload;
        entry.status = 'succeeded';
        entry.fetchedAt = fetchedAt;
        entry.data = { ...team, groups: groups.map((g) => ({ position: g.position, ids: g.players.map((p) => p.id) })) };
      })
      .addCase(fetchTeamBySlug.rejected, (state, action) => {
        const entry = state.details[action.meta.arg.slug];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'failed';
        entry.error = errorFrom(action);
      })

      // Mutation refresh: a new player changes player counts, QBs and team rosters.
      .addCase(addPlayer.fulfilled, (state) => {
        state.version += 1;
      });
  },
});

export default teamsSlice.reducer;
