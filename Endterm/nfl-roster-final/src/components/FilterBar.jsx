import { TEAMS, POSITIONS, SORT_OPTIONS, CONFERENCES, EXPERIENCE_FILTERS, AGE_FILTERS } from '../constants';

// Search + 5 filters (team, position, conference, experience, age) + sort. All values live in the URL.
function FilterBar({ values, onSearchChange, onChange, onReset }) {
  return (
    <div className="filters filters-wide">
      <label>
        Search
        <input type="search" value={values.search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Player or college" />
      </label>
      <label>
        Team
        <select value={values.team} onChange={(e) => onChange('team', e.target.value)}>
          <option value="">All teams</option>
          {TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      <label>
        Position
        <select value={values.position} onChange={(e) => onChange('position', e.target.value)}>
          <option value="">All positions</option>
          {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </label>
      <label>
        Conference
        <select value={values.conference} onChange={(e) => onChange('conference', e.target.value)}>
          <option value="">Both</option>
          {CONFERENCES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label>
        Experience
        <select value={values.experience} onChange={(e) => onChange('experience', e.target.value)}>
          <option value="">Any</option>
          {EXPERIENCE_FILTERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <label>
        Age
        <select value={values.age} onChange={(e) => onChange('age', e.target.value)}>
          <option value="">Any</option>
          {AGE_FILTERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <label>
        Sort by
        <select value={values.sort} onChange={(e) => onChange('sort', e.target.value)}>
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <button className="btn btn-plain" onClick={onReset}>Reset</button>
    </div>
  );
}

export default FilterBar;
