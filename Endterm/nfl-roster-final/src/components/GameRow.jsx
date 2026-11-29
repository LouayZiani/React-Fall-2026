import TeamLogo from './TeamLogo';
import { formatShortKickoff } from '../utils/format';

// One compact line: away logo @ home logo, with the kickoff time.
function GameRow({ game, favoriteId, children }) {
  return (
    <li className="game-row">
      <span className="game-row-teams">
        <TeamLogo team={game.away} size={34} />
        <span className={game.away.id === favoriteId ? 'is-fav' : ''}>{game.away.abbr}</span>
        <span className="muted">@</span>
        <TeamLogo team={game.home} size={34} />
        <span className={game.home.id === favoriteId ? 'is-fav' : ''}>{game.home.abbr}</span>
      </span>
      <span className="game-row-when muted">
        {game.week ? `Wk ${game.week} · ` : ''}{formatShortKickoff(game.date)}
      </span>
      {children}
    </li>
  );
}

export default GameRow;
