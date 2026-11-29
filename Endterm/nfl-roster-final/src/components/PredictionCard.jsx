import { Link } from 'react-router-dom';
import TeamLogo from './TeamLogo';
import ConfirmButton from './ConfirmButton';
import { formatShortKickoff, formatCoins, signed } from '../utils/format';
import { isLocked } from '../utils/predictions';

const LABEL = { pending: 'Pending', won: 'Won', lost: 'Lost', push: 'Tie, refunded' };

function PredictionCard({ prediction: p, onCancel, busy }) {
  const picked = p[p.pickSide];
  const canCancel = p.status === 'pending' && !isLocked(p.kickoff);

  return (
    <li className={`prediction-card status-border-${p.status}`}>
      <div className="prediction-teams">
        <span className={p.pickSide === 'away' ? 'picked' : ''}><TeamLogo team={p.away} size={44} /> {p.away.abbr}</span>
        <span className="muted">@</span>
        <span className={p.pickSide === 'home' ? 'picked' : ''}><TeamLogo team={p.home} size={44} /> {p.home.abbr}</span>
        {p.finalScore && <strong className="final-score">{p.finalScore.away} – {p.finalScore.home}</strong>}
        <span className={`status-badge status-${p.status}`}>{LABEL[p.status]}</span>
      </div>

      <p className="prediction-line">
        You picked <strong>{picked.name}</strong> for {formatCoins(p.stake)}
        {p.status === 'won' && <> · <strong className="gain">{signed(p.payout - p.stake)} coins</strong></>}
        {p.status === 'lost' && <> · <strong className="loss">{signed(-p.stake)} coins</strong></>}
      </p>
      <p className="muted small">
        Kickoff {formatShortKickoff(p.kickoff)}
        {p.keyPlayerId && <> · Player to watch: <Link to={`/players/${p.keyPlayerId}`}>{p.keyPlayerName || 'view player'}</Link></>}
      </p>
      {p.note && <p className="prediction-note">“{p.note}”</p>}
      {canCancel && (
        <ConfirmButton label="Cancel prediction" confirmLabel="Yes, refund me" disabled={busy} onConfirm={() => onCancel(p.id)} className="btn btn-plain btn-small" />
      )}
    </li>
  );
}

export default PredictionCard;
