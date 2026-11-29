import { createSelector } from "@reduxjs/toolkit";
import { playersAdapter } from "./playersSlice";

const EMPTY = Object.freeze([]);

export const {
  selectEntities: selectPlayerEntities,
  selectById: selectPlayerEntityById,
} = playersAdapter.getSelectors((state) => state.players);

export const selectPlayersVersion = (state) => state.players.version;
export const selectListEntry = (state, key) => state.players.lists[key];
export const selectDetailEntry = (state, id) => state.players.details[id];
export const selectOptionsState = (state) => state.players.options;
export const selectAddPlayerState = (state) => state.players.mutation;

export const selectPlayersForList = createSelector(
  [selectListEntry, selectPlayerEntities],
  (entry, entities) =>
    entry ? entry.ids.map((id) => entities[id]).filter(Boolean) : EMPTY,
);

export const selectCompareOptions = createSelector(
  [(state) => state.players.options.items],
  (items) =>
    items.map((o) => ({
      id: o.id,
      label: `${o.name} (${o.position}, ${o.team})`,
    })),
);
