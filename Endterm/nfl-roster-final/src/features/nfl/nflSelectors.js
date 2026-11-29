import { createSelector } from '@reduxjs/toolkit';

export const selectNflTeamsState = (state) => state.nfl.teams;
export const selectScheduleEntry = (state, teamId) => state.nfl.schedules[teamId];
export const selectUpcomingState = (state) => state.nfl.upcoming;

export const selectTeamsById = createSelector([(state) => state.nfl.teams.items], (items) =>
  Object.fromEntries(items.map((t) => [t.id, t])),
);
