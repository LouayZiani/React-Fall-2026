import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { useAuth } from '../context/AuthContext';
import useProfile from './useProfile';
import { useNflTeams } from './useNfl';
import { getGuestTeamId, setGuestTeamId, subscribeGuestPrefs } from '../services/guestPrefs';

// Business-logic hook for the "favourite team" feature.
// Signed-in users: stored in Firestore (follows them to any device). Guests: stored locally.
export default function useFavoriteTeam() {
  const { user, loading: authLoading } = useAuth();
  const { profile, isPending: profilePending, isError: profileError, error, saving, setFavoriteTeam } = useProfile();
  const { data: teams, byId, isPending: teamsPending } = useNflTeams();
  const guestTeamId = useSyncExternalStore(subscribeGuestPrefs, getGuestTeamId, () => null);

  const teamId = user ? profile?.favoriteTeamId ?? null : guestTeamId;
  const team = useMemo(() => (teamId ? byId[teamId] ?? null : null), [byId, teamId]);

  const choose = useCallback(
    async (id) => {
      if (user) await setFavoriteTeam(id);
      else setGuestTeamId(id);
    },
    [user, setFavoriteTeam],
  );

  return {
    team,
    teamId,
    teams,
    isGuest: !user,
    isLoading: authLoading || (Boolean(user) && profilePending) || (Boolean(teamId) && !team && teamsPending),
    isError: Boolean(user) && profileError,
    error,
    saving: saving.status === 'loading',
    saveError: saving.error,
    choose,
  };
}
