import { createSlice } from '@reduxjs/toolkit';
import { errorFrom } from '../../store/thunkUtils';
import { fetchNflTeams, fetchTeamGames, fetchUpcomingGames } from './nflThunks';

const emptyEntry = { status: 'idle', items: [], error: null, requestId: null, fetchedAt: null };

const initialState = {
  teams: { ...emptyEntry, fromFallback: false },
  schedules: {},
  upcoming: { ...emptyEntry },
};

const nflSlice = createSlice({
  name: 'nfl',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNflTeams.pending, (state, action) => {
        Object.assign(state.teams, { status: 'loading', error: null, requestId: action.meta.requestId });
      })
      .addCase(fetchNflTeams.fulfilled, (state, action) => {
        if (state.teams.requestId !== action.meta.requestId) return;
        Object.assign(state.teams, { status: 'succeeded', ...action.payload });
      })
      .addCase(fetchNflTeams.rejected, (state, action) => {
        if (state.teams.requestId !== action.meta.requestId) return;
        state.teams.status = 'failed';
        state.teams.error = errorFrom(action);
      })

      .addCase(fetchTeamGames.pending, (state, action) => {
        const { teamId } = action.meta.arg;
        state.schedules[teamId] = {
          ...(state.schedules[teamId] ?? emptyEntry),
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
        };
      })
      .addCase(fetchTeamGames.fulfilled, (state, action) => {
        const entry = state.schedules[action.meta.arg.teamId];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        Object.assign(entry, { status: 'succeeded', ...action.payload });
      })
      .addCase(fetchTeamGames.rejected, (state, action) => {
        const entry = state.schedules[action.meta.arg.teamId];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'failed';
        entry.error = errorFrom(action);
      })

      .addCase(fetchUpcomingGames.pending, (state, action) => {
        Object.assign(state.upcoming, { status: 'loading', error: null, requestId: action.meta.requestId });
      })
      .addCase(fetchUpcomingGames.fulfilled, (state, action) => {
        if (state.upcoming.requestId !== action.meta.requestId) return;
        Object.assign(state.upcoming, { status: 'succeeded', ...action.payload });
      })
      .addCase(fetchUpcomingGames.rejected, (state, action) => {
        if (state.upcoming.requestId !== action.meta.requestId) return;
        state.upcoming.status = 'failed';
        state.upcoming.error = errorFrom(action);
      });
  },
});

export default nflSlice.reducer;
