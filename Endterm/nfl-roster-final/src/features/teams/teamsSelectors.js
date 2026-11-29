import { createSelector } from '@reduxjs/toolkit';
import { selectPlayerEntities } from '../players/playersSelectors';

export const selectTeamsVersion = (state) => state.teams.version;
export const selectTeamSummaries = (state) => state.teams.summaries;
export const selectTeamEntry = (state, slug) => state.teams.details[slug];

export const selectTeamView = createSelector(
  [selectTeamEntry, selectPlayerEntities],
  (entry, entities) => {
    if (!entry?.data) return null;
    const { groups, ...team } = entry.data;
    return {
      ...team,
      groups: groups.map((g) => ({
        position: g.position,
        players: g.ids.map((id) => entities[id]).filter(Boolean),
      })),
    };
  }
);
