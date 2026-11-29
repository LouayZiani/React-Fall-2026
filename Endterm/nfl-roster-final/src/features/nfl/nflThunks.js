import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchNflTeams as apiFetchNflTeams,
  nflFallbackTeams,
  fetchTeamGames as apiFetchTeamGames,
  fetchUpcomingGames as apiFetchUpcomingGames,
} from '../../services/service';
import { toRejection, withRetry } from '../../store/thunkUtils';

const TEAMS_TTL = 24 * 60 * 60 * 1000;
const GAMES_TTL = 5 * 60 * 1000;
const fresh = (fetchedAt, ttl) => fetchedAt != null && Date.now() - fetchedAt < ttl;

// Team list + logos. If ESPN is unreachable we fall back to our own table, so the picker always works.
export const fetchNflTeams = createAsyncThunk(
  'nfl/fetchTeams',
  async (_arg, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => apiFetchNflTeams());
      return { items, fromFallback: false, fetchedAt: Date.now() };
    } catch (err) {
      if (err?.status === 404) return rejectWithValue(toRejection(err));
      return { items: nflFallbackTeams(), fromFallback: true, fetchedAt: Date.now() - TEAMS_TTL + 60 * 1000 };
    }
  },
  {
    condition: ({ force } = {}, { getState }) => {
      if (force) return true;
      const { teams } = getState().nfl;
      if (teams.status === 'loading') return false;
      return !(teams.status === 'succeeded' && fresh(teams.fetchedAt, TEAMS_TTL));
    },
  },
);

// One team's schedule (home page countdown).
export const fetchTeamGames = createAsyncThunk(
  'nfl/fetchTeamGames',
  async ({ teamId }, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => apiFetchTeamGames(teamId));
      return { items, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ teamId, force }, { getState }) => {
      if (force) return true;
      const entry = getState().nfl.schedules[teamId];
      if (!entry) return true;
      if (entry.status === 'loading') return false;
      return !(entry.status === 'succeeded' && fresh(entry.fetchedAt, GAMES_TTL));
    },
  },
);

// League wide games of the next two weeks (predictions page).
export const fetchUpcomingGames = createAsyncThunk(
  'nfl/fetchUpcoming',
  async (_arg, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => apiFetchUpcomingGames(14));
      return { items, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ force } = {}, { getState }) => {
      if (force) return true;
      const { upcoming } = getState().nfl;
      if (upcoming.status === 'loading') return false;
      return !(upcoming.status === 'succeeded' && fresh(upcoming.fetchedAt, GAMES_TTL));
    },
  },
);
