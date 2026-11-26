import { configureStore } from '@reduxjs/toolkit';
import playersReducer from '../features/players/playersSlice';
import teamsReducer from '../features/teams/teamsSlice';
import statsReducer from '../features/stats/statsSlice';

// Authentication stays in AuthContext (Firebase already owns that state).
// Temporary UI state (form fields, menu open, image failed) stays in components.
export const makeStore = () =>
  configureStore({
    reducer: {
      players: playersReducer,
      teams: teamsReducer,
      stats: statsReducer,
    },
  });

export const store = makeStore();
