import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import TeamLogo from './TeamLogo';
import Countdown from './Countdown';
import { formatKickoff } from '../utils/format';
import { teamSlug } from '../constants';

function Side({ team, isFavorite }) {
  return (
    <div className={`game-side ${isFavorite ? 'game-side-fav' : ''}`}>
      <TeamLogo team={team} size={104} disc />
      <span className="game-city">{team.name.replace(team.shortName, '').trim() || team.name}</span>
      <strong className="game-nick">{team.shortName || team.abbr}</strong>
      {team.record && <span className="game-record">{team.record}</span>}
    </div>
  );
}

// The big "next game" card on the home page.
function NextGameCard({ game, favoriteId, onRefresh }) {
  const live = game.state === 'in';
  const opponent = game.home.id === favoriteId ? game.away : game.home;

  // while a game is on, refresh the score once a minute
  useEffect(() => {
    if (!live || !onRefresh) return undefined;
    const id = setInterval(onRefresh, 60 * 1000);
    return () => clearInterval(id);
  }, [live, onRefresh]);

  const color = game.home.id === favoriteId ? game.home.color : game.away.color;
  const label = [game.seasonType, game.week ? `Week ${game.week}` : null].filter(Boolean).join(' · ');

  return (
    <section className="next-game" style={color ? { '--team': color } : undefined} aria-label="Next game">
      <header className="next-game-head">
        <span className="eyebrow">{live ? 'Live now' : 'Next game'}{label ? ` · ${label}` : ''}</span>
        {live && <span className="live-pill">● LIVE</span>}
      </header>

      <div className="matchup">
        <Side team={game.away} isFavorite={game.away.id === favoriteId} />
        <div className="matchup-mid">
          {live && game.away.score != null ? (
            <span className="matchup-score">{game.away.score} – {game.home.score}</span>
          ) : (
            <span className="matchup-at">@</span>
          )}
          {live && <span className="matchup-detail">{game.detail}</span>}
        </div>
        <Side team={game.home} isFavorite={game.home.id === favoriteId} />
      </div>

      {live ? (
        <p className="countdown-done" role="status">Game in progress</p>
      ) : (
        <Countdown target={game.date} onZero={onRefresh} />
      )}

      <p className="game-meta">
        <span>{formatKickoff(game.date)}</span>
        {game.venue && <span>{game.venue}{game.place ? `, ${game.place}` : ''}</span>}
        {game.broadcast && <span>TV: {game.broadcast}</span>}
      </p>

      <div className="game-actions">
        <Link className="btn btn-gold" to={`/predictions?game=${game.id}`}>Predict this game</Link>
        <Link className="btn btn-ghost" to={`/teams/${teamSlug(opponent.name)}`}>Scout {opponent.shortName || opponent.name}</Link>
      </div>
    </section>
  );
}

export default NextGameCard;
