import { createAsyncThunk } from '@reduxjs/toolkit';
import { loadProfile, saveProfile } from '../../services/service';
import { toRejection, withRetry } from '../../store/thunkUtils';

export const fetchProfile = createAsyncThunk(
  'profile/fetch',
  async ({ uid, email, favoriteTeamId }, { rejectWithValue }) => {
    try {
      const data = await withRetry(() => loadProfile(uid, { email, favoriteTeamId }));
      return { data, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ uid, force }, { getState }) => {
      if (force) return true;
      const p = getState().profile;
      if (p.uid !== uid) return false; // AuthContext has not announced this user yet
      if (p.status === 'loading') return false;
      return !(p.status === 'succeeded' && p.data);
    },
  },
);

// Used to choose / change the favourite team.
export const updateProfile = createAsyncThunk(
  'profile/update',
  async ({ uid, patch }, { rejectWithValue }) => {
    try {
      return await saveProfile(uid, patch);
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);
