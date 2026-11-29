import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import {
  fetchReports, fetchReport, createReport, updateReport, deleteReport,
} from '../features/reports/reportsThunks';
import { resetReportMutation } from '../features/reports/reportsSlice';
import {
  selectAllReports, selectReportById, selectReportsList, selectReportDetail, selectReportMutation,
  selectReportsForPlayer, selectReportsSummary,
} from '../features/reports/reportsSelectors';

function useLoadedUid() {
  const { user } = useAuth();
  const stateUid = useSelector((state) => state.reports.uid);
  const uid = user?.uid ?? null;
  return uid && stateUid === uid ? uid : null;
}

export function useReports() {
  const dispatch = useDispatch();
  const uid = useLoadedUid();
  const list = useSelector(selectReportsList);
  const data = useSelector(selectAllReports);

  useEffect(() => {
    if (uid) dispatch(fetchReports({ uid }));
  }, [dispatch, uid]);

  const loaded = list.fetchedAt != null;
  return {
    data,
    isPending: !loaded && list.status !== 'failed',
    isError: list.status === 'failed' && !loaded,
    error: list.error,
    refetch: useCallback(() => dispatch(fetchReports({ uid, force: true })), [dispatch, uid]),
  };
}

export function useReport(id) {
  const dispatch = useDispatch();
  const uid = useLoadedUid();
  const report = useSelector((state) => selectReportById(state, id));
  const detail = useSelector((state) => selectReportDetail(state, id));

  useEffect(() => {
    if (uid && id) dispatch(fetchReport({ uid, id }));
  }, [dispatch, uid, id]);

  return {
    data: report,
    error: detail?.error ?? null,
    isPending: !report && detail?.status !== 'failed',
    isError: !report && detail?.status === 'failed',
    refetch: useCallback(() => dispatch(fetchReport({ uid, id, force: true })), [dispatch, uid, id]),
  };
}

// Reports about one player (shown on the player detail page).
export function useReportsForPlayer(playerId) {
  const { isPending } = useReports();
  const reports = useSelector((state) => selectReportsForPlayer(state, playerId));
  return { reports, isPending };
}

export function useReportsSummary() {
  useReports();
  return useSelector(selectReportsSummary);
}

export function useReportMutations() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user?.uid;
  const mutation = useSelector(selectReportMutation);

  const create = useCallback((data) => dispatch(createReport({ uid, data })).unwrap(), [dispatch, uid]);
  const update = useCallback((id, data) => dispatch(updateReport({ uid, id, data })).unwrap(), [dispatch, uid]);
  const remove = useCallback((id) => dispatch(deleteReport({ uid, id })).unwrap(), [dispatch, uid]);
  const reset = useCallback(() => dispatch(resetReportMutation()), [dispatch]);

  return {
    create, update, remove, reset,
    isPending: mutation.status === 'loading',
    error: mutation.error,
    message: mutation.message,
  };
}
