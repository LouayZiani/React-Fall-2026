import { Link, useNavigate } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useWatchlist from '../hooks/useWatchlist';
import StatusMessage from '../components/StatusMessage';

export default function Watchlist() {
  useDocumentTitle('Player watchlist');
  const navigate = useNavigate();
  const { items, loading, error, remove, reportSummary } = useWatchlist();
  return <>
    <div className="toolbar"><h1>Player watchlist</h1><Link className="btn btn-plain" to="/players">Find players</Link></div>
    <p className="muted">Your personal radar: keep an eye on player profiles and see how your scouting grades develop over time.</p>
    {loading && <StatusMessage type="loading" message="Loading your watchlist..." />}
    {error && <StatusMessage type="error" message={error} />}
    {!loading && !items.length && <StatusMessage type="empty" message="Your watchlist is empty. Open a player profile and add them to your radar." actionLabel="Browse players" onAction={() => navigate('/players')} />}
    <div className="watchlist-grid">
      {items.map((entry) => {
        const player = entry.player || {};
        const summary = reportSummary(entry.playerId);
        return <article className="watch-card" key={entry.id}>
          <div className="watch-card-top"><div><span className="tag">{player.position || entry.playerPosition}</span><h2>{player.name || entry.playerName}</h2><p className="muted">{player.team || entry.playerTeam} · #{player.number ?? entry.jerseyNumber}</p></div>
          {player.headshot && <img src={player.headshot} alt="" />}</div>
          <div className="watch-stats">
            <div><strong>{player.age ?? '—'}</strong><small>Age</small></div>
            <div><strong>{player.yearsPro ?? '—'}</strong><small>Years pro</small></div>
            <div><strong>{player.weight ? `${player.weight} lb` : '—'}</strong><small>Weight</small></div>
          </div>
          <div className="watch-scouting">
            <strong>{summary.count ? `${summary.count} scouting ${summary.count === 1 ? 'report' : 'reports'}` : 'No scouting reports yet'}</strong>
            <span>{summary.avgGrade == null ? 'Create a report to track your evaluation.' : `Your average grade: ${summary.avgGrade.toFixed(2)} / 8.00`}</span>
            {summary.latest && <small>Latest: {summary.latest.title}</small>}
          </div>
          <div className="form-actions"><Link className="btn" to={`/players/${entry.playerId}`}>View profile</Link><button className="btn btn-plain" onClick={() => remove(entry.playerId)}>Remove</button></div>
        </article>;
      })}
    </div>
  </>;
}
