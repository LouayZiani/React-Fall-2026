import { createSelector } from '@reduxjs/toolkit';
import { playersAdapter } from './playersSlice';

const EMPTY = Object.freeze([]);

// ---- plain reusable selectors ----
export const {
  selectEntities: selectPlayerEntities,
  selectById: selectPlayerEntityById,
} = playersAdapter.getSelectors((state) => state.players);

export const selectPlayersVersion = (state) => state.players.version;
export const selectListEntry = (state, key) => state.players.lists[key];
export const selectDetailEntry = (state, id) => state.players.details[id];
export const selectOptionsState = (state) => state.players.options;
export const selectAddPlayerState = (state) => state.players.mutation;

// ---- memoised selectors (createSelector) ----

// ids stored in a list entry -> full player objects. Only recomputes when that list or the entities change.
export const selectPlayersForList = createSelector(
  [selectListEntry, selectPlayerEntities],
  (entry, entities) => (entry ? entry.ids.map((id) => entities[id]).filter(Boolean) : EMPTY)
);

// Compare dropdown: builds the "Name (POS, Team)" labels once per options change, not on every render.
export const selectCompareOptions = createSelector(
  [(state) => state.players.options.items],
  (items) => items.map((o) => ({ id: o.id, label: `${o.name} (${o.position}, ${o.team})` }))
);
