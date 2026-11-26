import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchTeams as apiFetchTeams, fetchTeam as apiFetchTeam } from '../../services/service';
import { isFresh, toRejection, withRetry } from '../../store/thunkUtils';

export const fetchTeamSummaries = createAsyncThunk(
  'teams/fetchSummaries',
  async (_arg, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => apiFetchTeams());
      return { items, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ force } = {}, { getState }) => {
      if (force) return true;
      const { summaries, version } = getState().teams;
      if (summaries.status === 'loading') return false;
      return !(summaries.status === 'succeeded' && summaries.version === version && isFresh(summaries.fetchedAt));
    },
  }
);

export const fetchTeamBySlug = createAsyncThunk(
  'teams/fetchBySlug',
  async ({ slug }, { rejectWithValue }) => {
    try {
      const team = await withRetry(() => apiFetchTeam(slug));
      return { ...team, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ slug, force }, { getState }) => {
      if (force) return true;
      const { details, version } = getState().teams;
      const entry = details[slug];
      if (!entry) return true;
      if (entry.status === 'loading') return false;
      return !(entry.status === 'succeeded' && entry.version === version && isFresh(entry.fetchedAt));
    },
  }
);
