import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFavoriteTeam from '../hooks/useFavoriteTeam';
import { useNflTeams } from '../hooks/useNfl';
import TeamLogo from '../components/TeamLogo';
import StatusMessage from '../components/StatusMessage';

const GROUPS = ['AFC', 'NFC'];

function ChooseTeam() {
  useDocumentTitle('Choose your team');
  const navigate = useNavigate();
  const location = useLocation();
  const { team: current, choose, saving, saveError, isGuest, isLoading } = useFavoriteTeam();
  const { data: teams, fromFallback, isPending, isError, error, refetch } = useNflTeams();

  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('');
  const [localError, setLocalError] = useState('');

  const activeId = selectedId ?? current?.id ?? null;

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase();
    return (teams ?? []).filter((t) => !term || t.name.toLowerCase().includes(term) || t.abbr.toLowerCase().includes(term));
  }, [teams, filter]);

  async function handleSave() {
    if (!activeId) return;
    setLocalError('');
    try {
      await choose(activeId);
      const from = location.state?.from?.pathname;
      navigate(from && from !== '/profile' && from !== '/choose-team' ? from : '/', { replace: true });
    } catch (err) {
      setLocalError(err?.message || 'Could not save your team. Try again.');
    }
  }

  if (isLoading || isPending) return <StatusMessage type="loading" message="Loading teams..." />;
  if (isError) {
    return <StatusMessage type="error" message={error.message} actionLabel="Try again" onAction={refetch} />;
  }

  return (
    <section>
      <div className="toolbar">
        <h1>Choose your favorite team</h1>
      </div>
      <p>
        Your team's logo goes on your profile, and the home page counts down to its next game.
        {isGuest && <> You are not logged in, so this choice is only saved on this device. <Link to="/login">Log in</Link> to keep it with your account.</>}
      </p>
      {fromFallback && (
        <p className="notice" role="status">Live team data from ESPN is unavailable right now, showing the saved team list.</p>
      )}

      <label className="field team-filter">
        Find a team
        <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Chiefs, KC, Dallas..." />
      </label>

      {visible.length === 0 && <StatusMessage type="empty" message="No team matches that search." />}

      {GROUPS.map((conf) => {
        const inGroup = visible.filter((t) => t.conference === conf);
        if (inGroup.length === 0) return null;
        return (
          <section key={conf}>
            <h2 className="group-title">{conf}</h2>
            <ul className="team-picker">
              {inGroup.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    className={`team-option ${activeId === t.id ? 'selected' : ''}`}
                    aria-pressed={activeId === t.id}
                    onClick={() => setSelectedId(t.id)}
                  >
                    <TeamLogo team={t} size={64} />
                    <span>{t.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {(localError || saveError) && <p className="notice" role="alert">{localError || saveError.message}</p>}

      <div className="sticky-actions">
        <button className="btn" type="button" onClick={handleSave} disabled={!activeId || saving}>
          {saving ? 'Saving...' : activeId ? 'Save my team' : 'Select a team'}
        </button>
        {current && <Link className="btn btn-plain" to="/profile">Cancel</Link>}
      </div>
    </section>
  );
}

export default ChooseTeam;
