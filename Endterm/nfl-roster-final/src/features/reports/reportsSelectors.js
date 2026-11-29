import { createSelector } from '@reduxjs/toolkit';
import { reportsAdapter } from './reportsSlice';

export const {
  selectAll: selectAllReports,
  selectById: selectReportById,
} = reportsAdapter.getSelectors((state) => state.reports);

export const selectReportsList = (state) => state.reports.list;
export const selectReportDetail = (state, id) => state.reports.details[id];
export const selectReportMutation = (state) => state.reports.mutation;

export const selectReportsForPlayer = createSelector(
  [selectAllReports, (_state, playerId) => playerId],
  (reports, playerId) => reports.filter((r) => String(r.playerId) === String(playerId)),
);

export const selectReportsSummary = createSelector([selectAllReports], (reports) => ({
  count: reports.length,
  avgGrade: reports.length ? Math.round((reports.reduce((s, r) => s + r.grade, 0) / reports.length) * 100) / 100 : null,
  best: reports.reduce((best, r) => (!best || r.grade > best.grade ? r : best), null),
}));
