import { PAYOUT_MULTIPLIER } from '../models/schemas';

// A game can only be settled with a final score. Returns null if it is not final yet.
export function computeOutcome(prediction, game) {
  if (!game || !game.completed) return null;
  const { home, away } = game;
  if (home.score == null || away.score == null) return null;

  const finalScore = { home: home.score, away: away.score };
  if (home.score === away.score) {
    return { status: 'push', payout: prediction.stake, finalScore };
  }
  const winnerSide = home.score > away.score ? 'home' : 'away';
  const won = prediction.pickSide === winnerSide;
  return {
    status: won ? 'won' : 'lost',
    payout: won ? Math.round(prediction.stake * PAYOUT_MULTIPLIER) : 0,
    finalScore,
  };
}

export function summarize(predictions) {
  const settled = predictions.filter((p) => p.status !== 'pending');
  const won = settled.filter((p) => p.status === 'won').length;
  const lost = settled.filter((p) => p.status === 'lost').length;
  const push = settled.filter((p) => p.status === 'push').length;
  const net = settled.reduce((sum, p) => sum + (p.payout - p.stake), 0);
  const decided = won + lost;
  return {
    total: predictions.length,
    pending: predictions.length - settled.length,
    won, lost, push, net,
    accuracy: decided ? Math.round((won / decided) * 100) : null,
    staked: predictions.reduce((sum, p) => sum + p.stake, 0),
  };
}

export const isLocked = (kickoffIso, now = Date.now()) => now >= Date.parse(kickoffIso);
// A game normally ends within ~4 h of kickoff. Only then do we ask ESPN for the final score.
export const isSettleable = (p, now = Date.now()) => p.status === 'pending' && now >= Date.parse(p.kickoff) + 3.5 * 3600 * 1000;
