import { useState } from 'react';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { usePlayers } from '../hooks/usePlayers';

// Search players through the API (debounced) and pick one. Used by the scouting report form.
function PlayerPicker({ value, onChange, error }) {
  const [term, setTerm] = useState('');
  const debounced = useDebouncedValue(term, 350);
  const search = debounced.trim();
  const { data, isPending, isError } = usePlayers({ search, page: 1, pageSize: 6 });

  if (value) {
    return (
      <div className="picked-player">
        <span>
          <strong>{value.name}</strong> <span className="muted">· {value.position} · {value.team}</span>
        </span>
        <button type="button" className="btn btn-plain btn-small" onClick={() => onChange(null)}>Change</button>
      </div>
    );
  }

  return (
    <div className="player-picker">
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Search a player by name or college"
        aria-invalid={Boolean(error)}
      />
      {search.length > 0 && (
        <ul className="picker-results">
          {isPending && <li className="muted">Searching...</li>}
          {isError && <li className="field-error">Search failed. Try again.</li>}
          {data && data.players.length === 0 && <li className="muted">No players match “{search}”.</li>}
          {data?.players.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onChange({ id: p.id, name: p.name, team: p.team, position: p.position })}>
                <strong>{p.name}</strong> <span className="muted">· {p.position} · {p.team}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default PlayerPicker;
