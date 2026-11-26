// Redux-backed data hooks. The pages still call the same hooks as before and get the same
// { data, error, isPending, isError, refetch } shape, but the data now comes from the Redux store.
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
  listKey,
  fetchPlayers,
  fetchPlayerById,
  addPlayer,
  fetchPlayerOptions,
  fetchRandomPlayerId,
} from '../features/players/playersThunks';
import { resetMutation } from '../features/players/playersSlice';
import {
  selectPlayersVersion,
  selectListEntry,
  selectPlayersForList,
  selectPlayerEntityById,
  selectDetailEntry,
  selectOptionsState,
  selectCompareOptions,
  selectAddPlayerState,
} from '../features/players/playersSelectors';

import { statsKey, fetchStats } from '../features/stats/statsThunks';
import { selectStatsEntry, selectStatsVersion } from '../features/stats/statsSelectors';

import { fetchTeamSummaries, fetchTeamBySlug } from '../features/teams/teamsThunks';
import {
  selectTeamsVersion,
  selectTeamSummaries,
  selectTeamEntry,
  selectTeamView,
} from '../features/teams/teamsSelectors';

// ---------------------------------------------------------------- players list
export function usePlayers(filters) {
  const dispatch = useDispatch();
  const key = listKey(filters);
  const version = useSelector(selectPlayersVersion);
  const entry = useSelector((state) => selectListEntry(state, key));
  const players = useSelector((state) => selectPlayersForList(state, key));

  // Runs when the URL filters change or after a mutation (version bump).
  // The thunk's `condition` skips the request if fresh data is already cached.
  useEffect(() => {
    dispatch(fetchPlayers({ filters }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, key, version]);

  const hasData = entry?.fetchedAt != null;

  return {
    data: hasData
      ? { players, total: entry.total, totalPages: entry.totalPages, page: entry.page }
      : undefined,
    error: entry?.error ?? null,
    isPending: !hasData && entry?.status !== 'failed',
    isFetching: entry?.status === 'loading',
    isError: entry?.status === 'failed' && !hasData,
    refetch: useCallback(() => dispatch(fetchPlayers({ filters, force: true })),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [dispatch, key]),
  };
}

// -------------------------------------------------------------- player detail
export function usePlayer(id) {
  const dispatch = useDispatch();
  const key = id ? String(id) : '';
  const player = useSelector((state) => (key ? selectPlayerEntityById(state, Number(key)) : undefined));
  const detail = useSelector((state) => selectDetailEntry(state, key));

  useEffect(() => {
    if (key) dispatch(fetchPlayerById({ id: key }));
  }, [dispatch, key]);

  return {
    data: player,
    error: detail?.error ?? null,
    isPending: Boolean(key) && !player && detail?.status !== 'failed',
    isError: !player && detail?.status === 'failed',
    refetch: useCallback(() => dispatch(fetchPlayerById({ id: key, force: true })), [dispatch, key]),
  };
}

// ------------------------------------------------------------ compare options
export function usePlayerOptions() {
  const dispatch = useDispatch();
  const version = useSelector(selectPlayersVersion);
  const options = useSelector(selectOptionsState);
  const data = useSelector(selectCompareOptions);

  useEffect(() => {
    dispatch(fetchPlayerOptions());
  }, [dispatch, version]);

  const hasData = options.fetchedAt != null;

  return {
    data: hasData ? data : undefined,
    error: options.error,
    isPending: !hasData && options.status !== 'failed',
    isError: options.status === 'failed' && !hasData,
    refetch: useCallback(() => dispatch(fetchPlayerOptions({ force: true })), [dispatch]),
  };
}

// ---------------------------------------------------------------------- stats
export function useStats(filters = {}) {
  const dispatch = useDispatch();
  const key = statsKey(filters);
  const version = useSelector(selectStatsVersion);
  const entry = useSelector((state) => selectStatsEntry(state, filters));

  useEffect(() => {
    dispatch(fetchStats({ filters }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, key, version]);

  const hasData = entry?.data != null;

  return {
    data: hasData ? entry.data : undefined,
    error: entry?.error ?? null,
    isPending: !hasData && entry?.status !== 'failed',
    isError: entry?.status === 'failed' && !hasData,
    isSuccess: hasData,
    refetch: useCallback(() => dispatch(fetchStats({ filters, force: true })),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [dispatch, key]),
  };
}

// ---------------------------------------------------------------------- teams
export function useTeams() {
  const dispatch = useDispatch();
  const version = useSelector(selectTeamsVersion);
  const summaries = useSelector(selectTeamSummaries);

  useEffect(() => {
    dispatch(fetchTeamSummaries());
  }, [dispatch, version]);

  const hasData = summaries.fetchedAt != null;

  return {
    data: hasData ? summaries.items : undefined,
    error: summaries.error,
    isPending: !hasData && summaries.status !== 'failed',
    isError: summaries.status === 'failed' && !hasData,
    refetch: useCallback(() => dispatch(fetchTeamSummaries({ force: true })), [dispatch]),
  };
}

export function useTeam(slug) {
  const dispatch = useDispatch();
  const version = useSelector(selectTeamsVersion);
  const entry = useSelector((state) => selectTeamEntry(state, slug));
  const team = useSelector((state) => selectTeamView(state, slug));

  useEffect(() => {
    if (slug) dispatch(fetchTeamBySlug({ slug }));
  }, [dispatch, slug, version]);

  return {
    data: team ?? undefined,
    error: entry?.error ?? null,
    isPending: Boolean(slug) && !team && entry?.status !== 'failed',
    isError: !team && entry?.status === 'failed',
    refetch: useCallback(() => dispatch(fetchTeamBySlug({ slug, force: true })), [dispatch, slug]),
  };
}

// ------------------------------------------------------------- random player
// One-shot: asks for a new random id every time /random opens, so nothing is cached.
export function useRandomPlayerId() {
  const dispatch = useDispatch();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ id: undefined, error: null, status: 'pending' });

  useEffect(() => {
    let active = true; // ignore the result if the component unmounted or a newer attempt started
    setState({ id: undefined, error: null, status: 'pending' });
    dispatch(fetchRandomPlayerId())
      .unwrap()
      .then((id) => active && setState({ id, error: null, status: 'success' }))
      .catch((error) => active && setState({ id: undefined, error, status: 'error' }));
    return () => {
      active = false;
    };
  }, [dispatch, attempt]);

  return {
    data: state.id,
    error: state.error,
    isPending: state.status === 'pending',
    isError: state.status === 'error',
    refetch: useCallback(() => setAttempt((n) => n + 1), []),
  };
}

// ------------------------------------------------------------------- mutation
export function useAddPlayer() {
  const dispatch = useDispatch();
  const { status, error } = useSelector(selectAddPlayerState);

  // unwrap() turns a rejected thunk into a thrown error ({ message, status }), so the form's try/catch keeps working.
  const mutateAsync = useCallback((data) => dispatch(addPlayer(data)).unwrap(), [dispatch]);
  const reset = useCallback(() => dispatch(resetMutation()), [dispatch]);

  return { mutateAsync, reset, isPending: status === 'loading', error };
}
