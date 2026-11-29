import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useFavoriteTeam from '../hooks/useFavoriteTeam';
import StatusMessage from './StatusMessage';

// Inside ProtectedRoute: a logged in user without a favorite team is sent to pick one first.
function TeamGate() {
  const { teamId, isLoading, isError, error } = useFavoriteTeam();
  const location = useLocation();

  if (isLoading) return <StatusMessage type="loading" message="Loading your account..." />;
  if (isError) return <StatusMessage type="error" message={error?.message || 'Could not load your account.'} />;
  if (!teamId) return <Navigate to="/choose-team" replace state={{ from: location }} />;
  return <Outlet />;
}

export default TeamGate;
