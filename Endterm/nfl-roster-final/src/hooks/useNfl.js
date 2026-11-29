import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNflTeams, fetchTeamGames, fetchUpcomingGames } from '../features/nfl/nflThunks';
import {
  selectNflTeamsState, selectScheduleEntry, selectUpcomingState, selectTeamsById,
} from '../features/nfl/nflSelectors';

// All 32 teams with logos (ESPN, with a static fallback).
export function useNflTeams() {
  const dispatch = useDispatch();
  const teams = useSelector(selectNflTeamsState);
  const byId = useSelector(selectTeamsById);

  useEffect(() => {
    dispatch(fetchNflTeams());
  }, [dispatch]);

  const hasData = teams.fetchedAt != null;
  return {
    data: hasData ? teams.items : undefined,
    byId,
    fromFallback: teams.fromFallback,
    error: teams.error,
    isPending: !hasData && teams.status !== 'failed',
    isError: teams.status === 'failed' && !hasData,
    refetch: useCallback(() => dispatch(fetchNflTeams({ force: true })), [dispatch]),
  };
}

// The next game of one team (the one that is live now, or the next one to kick off), plus what follows it.
export function useTeamGames(teamId) {
  const dispatch = useDispatch();
  const entry = useSelector((state) => selectScheduleEntry(state, teamId));

  useEffect(() => {
    if (teamId) dispatch(fetchTeamGames({ teamId }));
  }, [dispatch, teamId]);

  const items = entry?.items;
  const view = useMemo(() => {
    const games = items ?? [];
    const nextIndex = games.findIndex((g) => g.state !== 'post');
    const lastPlayed = [...games].reverse().find((g) => g.state === 'post') ?? null;
    return {
      next: nextIndex === -1 ? null : games[nextIndex],
      following: nextIndex === -1 ? [] : games.slice(nextIndex + 1, nextIndex + 4),
      lastPlayed,
    };
  }, [items]);

  const hasData = entry?.fetchedAt != null;
  return {
    ...view,
    error: entry?.error ?? null,
    isPending: Boolean(teamId) && !hasData && entry?.status !== 'failed',
    isFetching: entry?.status === 'loading',
    isError: entry?.status === 'failed' && !hasData,
    refetch: useCallback(() => dispatch(fetchTeamGames({ teamId, force: true })), [dispatch, teamId]),
  };
}

// League wide games in the next two weeks.
export function useUpcomingGames() {
  const dispatch = useDispatch();
  const upcoming = useSelector(selectUpcomingState);

  useEffect(() => {
    dispatch(fetchUpcomingGames());
  }, [dispatch]);

  const hasData = upcoming.fetchedAt != null;
  return {
    data: hasData ? upcoming.items : undefined,
    error: upcoming.error,
    isPending: !hasData && upcoming.status !== 'failed',
    isError: upcoming.status === 'failed' && !hasData,
    refetch: useCallback(() => dispatch(fetchUpcomingGames({ force: true })), [dispatch]),
  };
}
