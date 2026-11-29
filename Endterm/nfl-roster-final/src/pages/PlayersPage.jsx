import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  SORT_OPTIONS, DEFAULT_SORT, PAGE_SIZE, PAGE_SIZES, TEAMS, POSITIONS, CONFERENCES, EXPERIENCE_FILTERS, AGE_FILTERS,
} from '../constants';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebouncedValue from '../hooks/useDebouncedValue';
import FilterBar from '../components/FilterBar';
import PlayerList from '../components/PlayerList';

const oneOf = (value, allowed) => (allowed.includes(value) ? value : '');

function PlayersPage() {
  useDocumentTitle('Players');
  const [params, setParams] = useSearchParams();

  // Everything the list depends on is read from the URL, so refresh, back/forward and shared links all work.
  const search = params.get('q') ?? '';
  const team = oneOf(params.get('team') ?? '', TEAMS);
  const position = oneOf(params.get('position') ?? '', POSITIONS);
  const conference = oneOf(params.get('conference') ?? '', CONFERENCES);
  const experience = oneOf(params.get('experience') ?? '', EXPERIENCE_FILTERS.map((o) => o.value));
  const age = oneOf(params.get('age') ?? '', AGE_FILTERS.map((o) => o.value));
  const sortParam = params.get('sort');
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam : DEFAULT_SORT;
  const sizeParam = parseInt(params.get('size'), 10);
  const pageSize = PAGE_SIZES.includes(sizeParam) ? sizeParam : PAGE_SIZE;
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const lastPushed = useRef(search);

  useEffect(() => {
    if (debouncedSearch === lastPushed.current) return;
    lastPushed.current = debouncedSearch;
    changeParam('q', debouncedSearch, true);
  }, [debouncedSearch]);

  useEffect(() => {
    if (search !== lastPushed.current) {
      lastPushed.current = search;
      setSearchInput(search);
    }
  }, [search]);

  function changeParam(key, value, replace = false) {
    const next = new URLSearchParams(params);
    const isDefault =
      !value ||
      (key === 'sort' && value === DEFAULT_SORT) ||
      (key === 'size' && Number(value) === PAGE_SIZE) ||
      (key === 'page' && value === 1);
    if (isDefault) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace });
  }

  return (
    <>
      <div className="toolbar">
        <h1>Players</h1>
        <Link className="btn" to="/players/new">Add player</Link>
      </div>
      <FilterBar
        values={{ search: searchInput, team, position, conference, experience, age, sort }}
        onSearchChange={setSearchInput}
        onChange={changeParam}
        onReset={() => setParams({})}
      />
      <PlayerList
        filters={{ search, team, position, conference, experience, age, sort, page, pageSize }}
        onPageChange={(value) => changeParam('page', value)}
        onPageSizeChange={(value) => changeParam('size', value)}
        onReset={() => setParams({})}
      />
    </>
  );
}

export default PlayersPage;
