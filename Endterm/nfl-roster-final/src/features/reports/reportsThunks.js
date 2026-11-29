import { createAsyncThunk } from '@reduxjs/toolkit';
import { loadReports, loadReport, saveNewReport, saveReport, removeReport } from '../../services/service';
import { toRejection, withRetry } from '../../store/thunkUtils';

export const fetchReports = createAsyncThunk(
  'reports/fetchList',
  async ({ uid }, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => loadReports(uid));
      return { items, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ uid, force }, { getState }) => {
      if (force) return true;
      const r = getState().reports;
      if (r.uid !== uid || r.list.status === 'loading') return false;
      return r.list.status !== 'succeeded';
    },
  },
);

export const fetchReport = createAsyncThunk(
  'reports/fetchOne',
  async ({ uid, id }, { rejectWithValue }) => {
    try {
      return await withRetry(() => loadReport(uid, id));
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ uid, id, force }, { getState }) => {
      if (force) return true;
      const r = getState().reports;
      if (r.uid !== uid) return false;
      if (r.entities[id]) return false;
      return r.details[id]?.status !== 'loading';
    },
  },
);

// Mutations are not retried automatically: a retry could write the same report twice.
export const createReport = createAsyncThunk('reports/create', async ({ uid, data }, { rejectWithValue }) => {
  try {
    return await saveNewReport(uid, data);
  } catch (err) {
    return rejectWithValue(toRejection(err));
  }
});

export const updateReport = createAsyncThunk('reports/update', async ({ uid, id, data }, { rejectWithValue }) => {
  try {
    return await saveReport(uid, id, data);
  } catch (err) {
    return rejectWithValue(toRejection(err));
  }
});

export const deleteReport = createAsyncThunk('reports/delete', async ({ uid, id }, { rejectWithValue }) => {
  try {
    return await removeReport(uid, id);
  } catch (err) {
    return rejectWithValue(toRejection(err));
  }
});
