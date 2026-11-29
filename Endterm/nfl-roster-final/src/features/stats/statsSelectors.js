import { statsKey } from './statsThunks';

export const selectStatsVersion = (state) => state.stats.version;
export const selectStatsEntry = (state, filters) => state.stats.byKey[statsKey(filters)];
