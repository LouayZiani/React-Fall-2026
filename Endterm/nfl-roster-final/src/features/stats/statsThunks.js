import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchStats as apiFetchStats } from '../../services/service';
import { isFresh, toRejection, withRetry } from '../../store/thunkUtils';

export const statsKey = (f = {}) => JSON.stringify([f.team ?? '', f.position ?? '']);

export const fetchStats = createAsyncThunk(
  'stats/fetch',
  async ({ filters }, { rejectWithValue }) => {
    try {
      const data = await withRetry(() => apiFetchStats(filters));
      return { data, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ filters, force }, { getState }) => {
      if (force) return true;
      const { byKey, version } = getState().stats;
      const entry = byKey[statsKey(filters)];
      if (!entry) return true;
      if (entry.status === 'loading') return false;
      return !(entry.status === 'succeeded' && entry.version === version && isFresh(entry.fetchedAt));
    },
  }
);
