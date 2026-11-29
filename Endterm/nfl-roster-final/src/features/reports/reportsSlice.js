import { createSlice, createEntityAdapter } from '@reduxjs/toolkit';
import { errorFrom } from '../../store/thunkUtils';
import { userChanged } from '../../store/userActions';
import { fetchReports, fetchReport, createReport, updateReport, deleteReport } from './reportsThunks';

export const reportsAdapter = createEntityAdapter({
  sortComparer: (a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0),
});

const initialState = reportsAdapter.getInitialState({
  uid: null,
  list: { status: 'idle', error: null, requestId: null, fetchedAt: null },
  details: {},
  mutation: { status: 'idle', error: null, message: '' },
});

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    resetReportMutation(state) {
      state.mutation = { status: 'idle', error: null, message: '' };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(userChanged, (_state, action) => ({ ...initialState, uid: action.payload ?? null }))

      .addCase(fetchReports.pending, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        Object.assign(state.list, { status: 'loading', error: null, requestId: action.meta.requestId });
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId || state.uid !== action.meta.arg.uid) return;
        reportsAdapter.setAll(state, action.payload.items);
        Object.assign(state.list, { status: 'succeeded', fetchedAt: action.payload.fetchedAt });
      })
      .addCase(fetchReports.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        state.list.status = 'failed';
        state.list.error = errorFrom(action);
      })

      .addCase(fetchReport.pending, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        state.details[action.meta.arg.id] = { status: 'loading', error: null, requestId: action.meta.requestId };
      })
      .addCase(fetchReport.fulfilled, (state, action) => {
        const entry = state.details[action.meta.arg.id];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        reportsAdapter.upsertOne(state, action.payload);
        entry.status = 'succeeded';
      })
      .addCase(fetchReport.rejected, (state, action) => {
        const entry = state.details[action.meta.arg.id];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = 'failed';
        entry.error = errorFrom(action);
      })

      // create / update / delete share one mutation status so a form can show loading, error and success
      .addCase(createReport.pending, (state) => {
        state.mutation = { status: 'loading', error: null, message: '' };
      })
      .addCase(createReport.fulfilled, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        reportsAdapter.upsertOne(state, action.payload);
        state.mutation = { status: 'succeeded', error: null, message: 'Report saved.' };
      })
      .addCase(createReport.rejected, (state, action) => {
        state.mutation = { status: 'failed', error: errorFrom(action), message: '' };
      })

      .addCase(updateReport.pending, (state) => {
        state.mutation = { status: 'loading', error: null, message: '' };
      })
      .addCase(updateReport.fulfilled, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        reportsAdapter.upsertOne(state, action.payload);
        state.mutation = { status: 'succeeded', error: null, message: 'Report updated.' };
      })
      .addCase(updateReport.rejected, (state, action) => {
        state.mutation = { status: 'failed', error: errorFrom(action), message: '' };
      })

      .addCase(deleteReport.pending, (state) => {
        state.mutation = { status: 'loading', error: null, message: '' };
      })
      .addCase(deleteReport.fulfilled, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        reportsAdapter.removeOne(state, action.payload);
        delete state.details[action.payload];
        state.mutation = { status: 'succeeded', error: null, message: 'Report deleted.' };
      })
      .addCase(deleteReport.rejected, (state, action) => {
        state.mutation = { status: 'failed', error: errorFrom(action), message: '' };
      });
  },
});

export const { resetReportMutation } = reportsSlice.actions;
export default reportsSlice.reducer;
