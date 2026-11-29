import { Link } from 'react-router-dom';
import { useStats } from '../hooks/usePlayers';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFavoriteTeam from '../hooks/useFavoriteTeam';
import { useTeamGames } from '../hooks/useNfl';
import NextGameCard from '../components/NextGameCard';
import GameRow from '../components/GameRow';
import TeamLogo from '../components/TeamLogo';
import StatusMessage from '../components/StatusMessage';
import { formatShortKickoff } from '../utils/format';

const shortcuts = [
  { to: '/players', title: 'Players', text: 'Search, filter and sort every player.' },
  { to: '/teams', title: 'Teams', text: 'Open a team and see its roster by position.' },
  { to: '/predictions', title: 'Predictions', text: 'Pick winners with virtual coins.' },
  { to: '/scouting', title: 'Scouting reports', text: 'Your private notes on players.' },
  { to: '/compare', title: 'Compare', text: 'Put two players side by side.' },
  { to: '/dashboard', title: 'Dashboard', text: 'League numbers that react to your filters.' },
];

function PickTeamPrompt({ isGuest }) {
  return (
    <section className="next-game next-game-empty" aria-label="Choose your team">
      <p className="eyebrow">Your team</p>
      <h2>Pick your favorite team</h2>
      <p>
        Get a live countdown to its next game, with both team logos, kickoff time and stadium.
        {isGuest && ' You can pick one now and log in later to keep it.'}
      </p>
      <Link className="btn btn-gold" to="/choose-team">Choose a team</Link>
    </section>
  );
}

function FavoriteTeamSection() {
  const { team, teamId, isLoading, isGuest, isError, error } = useFavoriteTeam();
  const games = useTeamGames(team?.id);

  if (isLoading) return <StatusMessage type="loading" message="Loading your team..." />;
  if (isError) return <StatusMessage type="error" message={error?.message || 'Could not load your profile.'} />;
  if (!teamId || !team) return <PickTeamPrompt isGuest={isGuest} />;

  const header = (
    <div className="team-strip">
      <span className="team-strip-name"><TeamLogo team={team} size={36} /> {team.name}</span>
      <Link className="btn btn-plain btn-small" to="/choose-team">Change team</Link>
    </div>
  );

  if (games.isPending) {
    return (<>{header}<StatusMessage type="loading" message="Looking up the schedule..." /></>);
  }

  if (games.isError) {
    return (
      <>
        {header}
        <StatusMessage type="error" message={games.error.message} actionLabel="Try again" onAction={games.refetch} />
      </>
    );
  }

  if (!games.next) {
    return (
      <>
        {header}
        <StatusMessage type="empty" message={`No upcoming games for the ${team.shortName || team.name} right now. The season may be over.`} />
        {games.lastPlayed && (
          <ul className="game-list"><GameRow game={games.lastPlayed} favoriteId={team.id}>
            <span className="muted">Final: {games.lastPlayed.away.score}–{games.lastPlayed.home.score}</span>
          </GameRow></ul>
        )}
      </>
    );
  }

  return (
    <>
      {header}
      <NextGameCard game={games.next} favoriteId={team.id} onRefresh={games.refetch} />
      {games.following.length > 0 && (
        <section className="after-next">
          <h3>After that</h3>
          <ul className="game-list">
            {games.following.map((g) => (
              <GameRow key={g.id} game={g} favoriteId={team.id}>
                <span className="muted small">{g.venue ?? ''}</span>
              </GameRow>
            ))}
          </ul>
        </section>
      )}
      {games.lastPlayed && (
        <p className="muted small">
          Last game: {games.lastPlayed.away.abbr} {games.lastPlayed.away.score} – {games.lastPlayed.home.abbr} {games.lastPlayed.home.score}
          {' '}({formatShortKickoff(games.lastPlayed.date)})
        </p>
      )}
    </>
  );
}

function Home() {
  useDocumentTitle('');
  const { data, isSuccess } = useStats({});

  return (
    <>
      <FavoriteTeamSection />

      <section className="hero">
        <div className="hero-text">
          <h1>NFL Roster</h1>
          <p>
            A roster browser for real NFL players. Look someone up, open a team, compare two players, write private
            scouting reports and test your predictions against real results. Built for Chiefs Kingdom, that is why it's
            themed RED!!
          </p>

          {isSuccess && data.total > 0 && (
            <p className="hero-count">
              {data.total} players on {data.teams} teams
            </p>
          )}

          <div className="hero-actions">
            <Link className="btn" to="/players">Browse players</Link>
            <Link className="btn btn-plain" to="/teams/kansas-city-chiefs">
              Visit the Chiefs
            </Link>
          </div>
        </div>

        <img
          className="hero-image"
          src={`${import.meta.env.BASE_URL}chiefs-bg.jpg`}
          alt="Patrick Mahomes in a Kansas City Chiefs uniform"
        />
      </section>

      <ul className="grid shortcuts">
        {shortcuts.map((s) => (
          <li key={s.to}>
            <Link className="card shortcut" to={s.to}>
              <span className="card-name">{s.title}</span>
              <span className="card-team">{s.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default Home;
