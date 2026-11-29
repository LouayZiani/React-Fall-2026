import { Link } from 'react-router-dom';
import { useReportsForPlayer } from '../hooks/useReports';
import { gradeLabel } from '../utils/validators';

// Shown on the player page for logged in users: your private reports about this player.
function PlayerReports({ playerId }) {
  const { reports, isPending } = useReportsForPlayer(playerId);

  return (
    <section className="player-reports">
      <h2>My scouting reports</h2>
      {isPending ? (
        <p className="muted">Loading...</p>
      ) : reports.length === 0 ? (
        <p className="muted">You have not scouted this player yet.</p>
      ) : (
        <ul className="mini-list">
          {reports.map((r) => (
            <li key={r.id}>
              <Link to={`/scouting/${r.id}`}>{r.title}</Link>
              <span className="tag">{Number(r.grade).toFixed(2)}</span>
              <span className="muted">{gradeLabel(r.grade)}</span>
            </li>
          ))}
        </ul>
      )}
      <Link className="btn btn-plain" to={`/scouting/new?player=${playerId}`}>Write a report on this player</Link>
    </section>
  );
}

export default PlayerReports;
