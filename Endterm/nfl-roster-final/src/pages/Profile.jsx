import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import useFavoriteTeam from '../hooks/useFavoriteTeam';
import useProfile from '../hooks/useProfile';
import usePredictions from '../hooks/usePredictions';
import { useReports, useReportsSummary } from '../hooks/useReports';
import TeamLogo from '../components/TeamLogo';
import StatCard from '../components/StatCard';
import StatusMessage from '../components/StatusMessage';
import { formatDate, formatCoins, signed } from '../utils/format';

function Profile() {
  useDocumentTitle('My Profile');

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { team } = useFavoriteTeam();
  const { profile, isPending, isError, error, refetch } = useProfile();
  const { stats, data: predictions } = usePredictions();
  const { data: reports } = useReports();
  const summary = useReportsSummary();

  const [submitting, setSubmitting] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  async function handleLogout() {
    setSubmitting(true);
    setLogoutError('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setLogoutError(err.message || 'Unable to log out. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending) return <StatusMessage type="loading" message="Loading your profile..." />;
  if (isError) {
    return <StatusMessage type="error" message={error?.message || 'Could not load your profile.'} actionLabel="Try again" onAction={refetch} />;
  }

  return (
    <section>
      <div className="profile-head" style={team?.color ? { '--team': team.color } : undefined}>
        {team ? <TeamLogo team={team} size={110} disc /> : <span className="profile-avatar">?</span>}
        <div>
          <p className="eyebrow">Signed in as</p>
          <h1>{user.email}</h1>
          <p>
            {team ? <>Favorite team: <strong>{team.name}</strong></> : 'No favorite team yet.'}
            {profile?.createdAt ? <> · Member since {formatDate(profile.createdAt)}</> : null}
          </p>
          <div className="hero-actions">
            <Link className="btn btn-gold" to="/choose-team">{team ? 'Change team' : 'Choose a team'}</Link>
            <button className="btn btn-ghost" type="button" onClick={handleLogout} disabled={submitting}>
              {submitting ? 'Logging out...' : 'Log out'}
            </button>
          </div>
        </div>
      </div>

      {logoutError && <p className="notice" role="alert">{logoutError}</p>}

      <h2>My activity</h2>
      <div className="stats">
        <StatCard label="Coins" value={profile ? Math.round(profile.bankroll).toLocaleString('en-US') : '—'} />
        <StatCard label="Predictions (W-L-T)" value={`${stats.won}-${stats.lost}-${stats.push}`} />
        <StatCard label="Accuracy" value={stats.accuracy == null ? '—' : `${stats.accuracy}%`} />
        <StatCard label="Net coins" value={signed(stats.net)} />
        <StatCard label="Scouting reports" value={summary.count} />
        <StatCard label="Average grade" value={summary.avgGrade == null ? '—' : summary.avgGrade.toFixed(2)} />
      </div>

      <div className="breakdowns">
        <section className="breakdown">
          <h3>Latest predictions</h3>
          {predictions.length === 0 ? (
            <p className="muted">None yet. <Link to="/predictions">Make your first pick.</Link></p>
          ) : (
            <ul className="mini-list">
              {predictions.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <span>{p.away.abbr} @ {p.home.abbr}</span>
                  <span className={`status-badge status-${p.status}`}>{p.status}</span>
                  <span className="muted">{formatCoins(p.stake)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/predictions">All predictions</Link>
        </section>

        <section className="breakdown">
          <h3>Latest scouting reports</h3>
          {reports.length === 0 ? (
            <p className="muted">None yet. <Link to="/scouting/new">Write your first report.</Link></p>
          ) : (
            <ul className="mini-list">
              {reports.slice(0, 4).map((r) => (
                <li key={r.id}>
                  <Link to={`/scouting/${r.id}`}>{r.playerName}</Link>
                  <span className="tag">{Number(r.grade).toFixed(2)}</span>
                  <span className="muted">{r.playerPosition}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/scouting">All reports</Link>
        </section>
      </div>
    </section>
  );
}

export default Profile;
