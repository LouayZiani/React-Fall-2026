import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFavoriteTeam from '../hooks/useFavoriteTeam';
import useProfile from '../hooks/useProfile';
import usePredictions from '../hooks/usePredictions';
import { useTeamGames, useUpcomingGames } from '../hooks/useNfl';
import GameRow from '../components/GameRow';
import PredictionForm from '../components/PredictionForm';
import PredictionCard from '../components/PredictionCard';
import StatCard from '../components/StatCard';
import StatusMessage from '../components/StatusMessage';
import { signed } from '../utils/format';

function Predictions() {
  useDocumentTitle('Predictions');
  const [params, setParams] = useSearchParams();
  const openId = params.get('game');

  const { team } = useFavoriteTeam();
  const { profile } = useProfile();
  const predictions = usePredictions();
  const upcoming = useUpcomingGames();
  const mine = useTeamGames(team?.id);
  const bankroll = profile?.bankroll ?? 0;

  // reset success / error banners when leaving the page
  const { reset } = predictions;
  useEffect(() => () => reset(), [reset]);

  const predictedIds = useMemo(() => new Set(predictions.data.map((p) => p.gameId)), [predictions.data]);

  // League games plus the favorite team's next games (they can be further away than two weeks).
  const { teamGames, leagueGames } = useMemo(() => {
    const merged = new Map();
    [...(mine.next ? [mine.next] : []), ...mine.following, ...(upcoming.data ?? [])].forEach((g) => {
      if (g.state === 'pre' && Date.parse(g.date) > Date.now() && !merged.has(g.id)) merged.set(g.id, g);
    });
    const all = [...merged.values()].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
    const isMine = (g) => team && (g.home.id === team.id || g.away.id === team.id);
    return { teamGames: all.filter(isMine), leagueGames: all.filter((g) => !isMine(g)) };
  }, [mine.next, mine.following, upcoming.data, team]);

  function setOpen(id) {
    const next = new URLSearchParams(params);
    if (id) next.set('game', id);
    else next.delete('game');
    setParams(next, { replace: true });
  }

  function renderGame(game) {
    const done = predictions.data.find((p) => p.gameId === game.id);
    return (
      <div key={game.id}>
        <ul className="game-list">
          <GameRow game={game} favoriteId={team?.id}>
            {done ? (
              <span className="status-badge status-pending">Picked {done[done.pickSide].abbr}</span>
            ) : (
              <button className="btn btn-small" type="button" onClick={() => setOpen(openId === game.id ? null : game.id)}>
                {openId === game.id ? 'Close' : 'Predict'}
              </button>
            )}
          </GameRow>
        </ul>
        {openId === game.id && !predictedIds.has(game.id) && (
          <PredictionForm game={game} bankroll={bankroll} pending={predictions.mutating} onPlace={predictions.place} onClose={() => setOpen(null)} />
        )}
      </div>
    );
  }

  const gamesLoading = upcoming.isPending && mine.isPending;
  const gamesError = upcoming.isError && !teamGames.length && !leagueGames.length;

  return (
    <>
      <div className="toolbar">
        <h1>Predictions</h1>
        <span className="coins-chip" aria-label="Your coins">🪙 {Math.round(bankroll).toLocaleString('en-US')} coins</span>
      </div>
      <p className="notice">
        Pick the winner of an upcoming game and stake some coins. Coins are virtual, there is no real money. Right pick: you get your stake × 1.9 back.
        Wrong: the stake is gone. A tie gives it back. Games are settled automatically from the real final score.
      </p>

      <div className="stats">
        <StatCard label="Record (W-L-T)" value={`${predictions.stats.won}-${predictions.stats.lost}-${predictions.stats.push}`} />
        <StatCard label="Accuracy" value={predictions.stats.accuracy == null ? '—' : `${predictions.stats.accuracy}%`} />
        <StatCard label="Net coins" value={signed(predictions.stats.net)} />
        <StatCard label="Waiting for kickoff / final" value={predictions.stats.pending} />
      </div>

      {predictions.message && <p className="notice notice-success" role="status">{predictions.message}</p>}
      {predictions.mutationError && <p className="notice" role="alert">{predictions.mutationError.message}</p>}

      <h2>Upcoming games</h2>
      {gamesLoading && <StatusMessage type="loading" message="Loading games from ESPN..." />}
      {gamesError && (
        <StatusMessage type="error" message={upcoming.error.message} actionLabel="Try again" onAction={upcoming.refetch} />
      )}
      {!gamesLoading && !gamesError && teamGames.length + leagueGames.length === 0 && (
        <StatusMessage type="empty" message="No upcoming games in the next two weeks. Come back when the schedule resumes." />
      )}

      {teamGames.length > 0 && (
        <section>
          <h3>{team.shortName || team.name} games</h3>
          {teamGames.map(renderGame)}
        </section>
      )}
      {leagueGames.length > 0 && (
        <section>
          <h3>Around the league</h3>
          {leagueGames.map(renderGame)}
        </section>
      )}

      <h2>My predictions</h2>
      {predictions.isPending && <StatusMessage type="loading" message="Loading your predictions..." />}
      {predictions.isError && (
        <StatusMessage type="error" message={predictions.error.message} actionLabel="Try again" onAction={predictions.refetch} />
      )}
      {!predictions.isPending && !predictions.isError && predictions.data.length === 0 && (
        <StatusMessage type="empty" message="No predictions yet. Pick a game above." />
      )}
      <ul className="prediction-list">
        {predictions.data.map((p) => (
          <PredictionCard key={p.id} prediction={p} onCancel={predictions.cancel} busy={predictions.mutating} />
        ))}
      </ul>
    </>
  );
}

export default Predictions;
