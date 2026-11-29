import { useMemo, useState } from 'react';
import { useTeam } from '../hooks/usePlayers';
import { teamSlug, POSITIONS } from '../constants';
import TeamLogo from './TeamLogo';
import FormField from './FormField';
import { validateStake } from '../utils/validators';
import { MIN_STAKE, PAYOUT_MULTIPLIER } from '../models/schemas';

// "Player to watch" dropdown, filled from the players API (the primary entity) for the two teams.
function PlayerToWatch({ game, value, onChange }) {
  const away = useTeam(teamSlug(game.away.name));
  const home = useTeam(teamSlug(game.home.name));

  const groups = useMemo(() => {
    const build = (team, label) => ({
      label,
      players: (team.data?.groups ?? [])
        .flatMap((g) => g.players)
        .sort((a, b) => POSITIONS.indexOf(a.position) - POSITIONS.indexOf(b.position) || a.name.localeCompare(b.name)),
    });
    return [build(away, game.away.name), build(home, game.home.name)].filter((g) => g.players.length > 0);
  }, [away.data, home.data, game.away.name, game.home.name]);

  const loading = away.isPending || home.isPending;

  return (
    <FormField label="Player to watch (optional)">
      <select
        value={value?.id ?? ''}
        onChange={(e) => onChange(groups.flatMap((g) => g.players).find((p) => String(p.id) === e.target.value) ?? null)}
        disabled={loading}
      >
        <option value="">{loading ? 'Loading players...' : 'No player'}</option>
        {groups.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.players.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.position}, #{p.number})</option>
            ))}
          </optgroup>
        ))}
      </select>
    </FormField>
  );
}

function PredictionForm({ game, bankroll, pending, onPlace, onClose }) {
  const [pickSide, setPickSide] = useState('');
  const [stake, setStake] = useState('50');
  const [note, setNote] = useState('');
  const [keyPlayer, setKeyPlayer] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    if (!pickSide) next.pick = 'Pick the winner.';
    const stakeProblem = validateStake(stake, bankroll);
    if (stakeProblem) next.stake = stakeProblem;
    if (note.length > 200) next.note = 'Keep your reasoning under 200 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitError('');
    try {
      await onPlace({ game, pickSide, stake: Number(stake), note, keyPlayer: keyPlayer ? { id: keyPlayer.id, name: keyPlayer.name } : null });
      onClose();
    } catch (err) {
      setSubmitError(err?.message || 'Could not place the prediction.');
    }
  }

  const winnings = Number.isInteger(Number(stake)) ? Math.round(Number(stake) * (PAYOUT_MULTIPLIER - 1)) : 0;

  return (
    <form className="prediction-form" onSubmit={handleSubmit} noValidate>
      <fieldset>
        <legend>Who wins?</legend>
        <div className="pick-options">
          {[['away', game.away], ['home', game.home]].map(([side, team]) => (
            <label key={side} className={`pick-option ${pickSide === side ? 'selected' : ''}`}>
              <input type="radio" name={`pick-${game.id}`} value={side} checked={pickSide === side} onChange={() => setPickSide(side)} />
              <TeamLogo team={team} size={56} />
              <span>{team.name}</span>
              <small className="muted">{side === 'home' ? 'Home' : 'Away'}</small>
            </label>
          ))}
        </div>
        {errors.pick && <span className="field-error">{errors.pick}</span>}
      </fieldset>

      <div className="form-grid">
        <FormField label={`Stake (min ${MIN_STAKE}, you have ${Math.round(bankroll)})`} error={errors.stake}>
          <input type="number" inputMode="numeric" min={MIN_STAKE} step="1" value={stake} onChange={(e) => setStake(e.target.value)} />
        </FormField>
        <PlayerToWatch game={game} value={keyPlayer} onChange={setKeyPlayer} />
      </div>

      <FormField label="Why? (optional)" error={errors.note}>
        <textarea rows="2" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Your reasoning, for future you" />
      </FormField>

      <p className="muted small">If you are right you get {Math.round(Number(stake) * PAYOUT_MULTIPLIER) || 0} coins back (+{winnings}). A tie returns your stake. Virtual coins only.</p>
      {submitError && <p className="notice" role="alert">{submitError}</p>}

      <div className="form-actions">
        <button className="btn" type="submit" disabled={pending}>{pending ? 'Placing...' : 'Lock in prediction'}</button>
        <button className="btn btn-plain" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}

export default PredictionForm;
