import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { fetchProfile, updateProfile } from '../features/profile/profileThunks';
import { selectProfileState } from '../features/profile/profileSelectors';
import { getGuestTeamId } from '../services/guestPrefs';

// The signed-in user's Firestore profile (favourite team, coin bankroll).
export default function useProfile() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const state = useSelector(selectProfileState);
  const uid = user?.uid ?? null;
  const email = user?.email ?? '';

  useEffect(() => {
    // state.uid === uid means AuthContext has already announced this user to the store
    if (uid && state.uid === uid) {
      dispatch(fetchProfile({ uid, email, favoriteTeamId: getGuestTeamId() }));
    }
  }, [dispatch, uid, email, state.uid]);

  const setFavoriteTeam = useCallback(
    (teamId) => dispatch(updateProfile({ uid, patch: { favoriteTeamId: teamId } })).unwrap(),
    [dispatch, uid],
  );

  const refetch = useCallback(
    () => dispatch(fetchProfile({ uid, email, force: true })),
    [dispatch, uid, email],
  );

  return {
    profile: uid ? state.data : null,
    isPending: Boolean(uid) && !state.data && state.status !== 'failed',
    isError: Boolean(uid) && !state.data && state.status === 'failed',
    error: state.error,
    saving: state.saving,
    setFavoriteTeam,
    refetch,
  };
}
