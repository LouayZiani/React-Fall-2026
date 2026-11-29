import { configureStore } from '@reduxjs/toolkit';
import playersReducer from '../features/players/playersSlice';
import teamsReducer from '../features/teams/teamsSlice';
import statsReducer from '../features/stats/statsSlice';
import nflReducer from '../features/nfl/nflSlice';
import profileReducer from '../features/profile/profileSlice';
import reportsReducer from '../features/reports/reportsSlice';
import predictionsReducer from '../features/predictions/predictionsSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      players: playersReducer,
      teams: teamsReducer,
      stats: statsReducer,
      nfl: nflReducer, // ESPN: teams, logos, schedules, upcoming games
      profile: profileReducer, // Firestore: user profile + bankroll
      reports: reportsReducer, // Firestore: scouting reports (secondary entity)
      predictions: predictionsReducer, // Firestore: predictions (third resource)
    },
  });

export const store = makeStore();
