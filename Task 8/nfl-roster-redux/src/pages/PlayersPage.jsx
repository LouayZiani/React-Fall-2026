import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SORT_OPTIONS, DEFAULT_SORT } from '../constants';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebouncedValue from '../hooks/useDebouncedValue';
import FilterBar from '../components/FilterBar';
import PlayerList from '../components/PlayerList';

function PlayersPage() {
  useDocumentTitle('Players');
  const [params, setParams] = useSearchParams();

  const search = params.get('q') ?? '';
  const team = params.get('team') ?? '';
  const position = params.get('position') ?? '';
  const sortParam = params.get('sort');
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam : DEFAULT_SORT;
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  // The input is controlled by local state so typing is instant. The URL (and therefore the
  // Redux request) only updates 400 ms after the user stops typing.
  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const lastPushed = useRef(search); // the last q value we know is in the URL

  useEffect(() => {
    if (debouncedSearch === lastPushed.current) return;
    lastPushed.current = debouncedSearch;
    changeParam('q', debouncedSearch, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // The URL changed from somewhere else (Reset button, back/forward, a link): mirror it into the input.
  useEffect(() => {
    if (search !== lastPushed.current) {
      lastPushed.current = search;
      setSearchInput(search);
    }
  }, [search]);

  function changeParam(key, value, replace = false) {
    const next = new URLSearchParams(params);
    const isDefault = !value || (key === 'sort' && value === DEFAULT_SORT) || (key === 'page' && value === 1);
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
        search={searchInput}
        team={team}
        position={position}
        sort={sort}
        onSearchChange={setSearchInput}
        onTeamChange={(value) => changeParam('team', value)}
        onPositionChange={(value) => changeParam('position', value)}
        onSortChange={(value) => changeParam('sort', value)}
        onReset={() => setParams({})}
      />
      <PlayerList
        search={search}
        team={team}
        position={position}
        sort={sort}
        page={page}
        onPageChange={(value) => changeParam('page', value)}
        onReset={() => setParams({})}
      />
    </>
  );
}

export default PlayersPage;
