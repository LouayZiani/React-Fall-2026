import { createSelector } from '@reduxjs/toolkit';
import { predictionsAdapter } from './predictionsSlice';
import { summarize } from '../../utils/predictions';

export const {
  selectAll: selectAllPredictions,
  selectById: selectPredictionById,
} = predictionsAdapter.getSelectors((state) => state.predictions);

export const selectPredictionsList = (state) => state.predictions.list;
export const selectPredictionMutation = (state) => state.predictions.mutation;
export const selectPredictionStats = createSelector([selectAllPredictions], summarize);
