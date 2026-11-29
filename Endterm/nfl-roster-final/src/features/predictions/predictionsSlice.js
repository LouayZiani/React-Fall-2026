import { createSlice, createEntityAdapter } from '@reduxjs/toolkit';
import { errorFrom } from '../../store/thunkUtils';
import { userChanged } from '../../store/userActions';
import { fetchPredictions, placePrediction, cancelPrediction, settlePrediction } from './predictionsThunks';

export const predictionsAdapter = createEntityAdapter({
  sortComparer: (a, b) => Date.parse(b.kickoff) - Date.parse(a.kickoff),
});

const initialState = predictionsAdapter.getInitialState({
  uid: null,
  list: { status: 'idle', error: null, requestId: null, fetchedAt: null },
  settling: {},
  mutation: { status: 'idle', error: null, message: '' },
});

const predictionsSlice = createSlice({
  name: 'predictions',
  initialState,
  reducers: {
    resetPredictionMutation(state) {
      state.mutation = { status: 'idle', error: null, message: '' };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(userChanged, (_state, action) => ({ ...initialState, uid: action.payload ?? null }))

      .addCase(fetchPredictions.pending, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        Object.assign(state.list, { status: 'loading', error: null, requestId: action.meta.requestId });
      })
      .addCase(fetchPredictions.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId || state.uid !== action.meta.arg.uid) return;
        predictionsAdapter.setAll(state, action.payload.items);
        Object.assign(state.list, { status: 'succeeded', fetchedAt: action.payload.fetchedAt });
      })
      .addCase(fetchPredictions.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        state.list.status = 'failed';
        state.list.error = errorFrom(action);
      })

      .addCase(placePrediction.pending, (state) => {
        state.mutation = { status: 'loading', error: null, message: '' };
      })
      .addCase(placePrediction.fulfilled, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        predictionsAdapter.upsertOne(state, action.payload);
        state.mutation = { status: 'succeeded', error: null, message: 'Prediction locked in. Good luck!' };
      })
      .addCase(placePrediction.rejected, (state, action) => {
        state.mutation = { status: 'failed', error: errorFrom(action), message: '' };
      })

      .addCase(cancelPrediction.pending, (state) => {
        state.mutation = { status: 'loading', error: null, message: '' };
      })
      .addCase(cancelPrediction.fulfilled, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        predictionsAdapter.removeOne(state, action.payload);
        state.mutation = { status: 'succeeded', error: null, message: 'Prediction cancelled and your stake was refunded.' };
      })
      .addCase(cancelPrediction.rejected, (state, action) => {
        state.mutation = { status: 'failed', error: errorFrom(action), message: '' };
      })

      .addCase(settlePrediction.pending, (state, action) => {
        state.settling[action.meta.arg.id] = true;
      })
      .addCase(settlePrediction.fulfilled, (state, action) => {
        delete state.settling[action.meta.arg.id];
        if (state.uid !== action.meta.arg.uid) return;
        const { prediction, changed } = action.payload;
        if (changed && prediction) predictionsAdapter.upsertOne(state, prediction);
      })
      .addCase(settlePrediction.rejected, (state, action) => {
        delete state.settling[action.meta.arg.id];
      });
  },
});

export const { resetPredictionMutation } = predictionsSlice.actions;
export default predictionsSlice.reducer;
