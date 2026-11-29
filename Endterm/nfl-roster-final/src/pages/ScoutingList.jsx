import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { useReports, useReportsSummary } from '../hooks/useReports';
import ReportCard from '../components/ReportCard';
import StatCard from '../components/StatCard';
import StatusMessage from '../components/StatusMessage';

const SORTS = [
  { value: 'updated', label: 'Recently updated' },
  { value: 'grade', label: 'Grade, highest first' },
  { value: 'player', label: 'Player name, A to Z' },
];

function ScoutingList() {
  useDocumentTitle('Scouting reports');
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data, isPending, isError, error, refetch } = useReports();
  const summary = useReportsSummary();

  const q = params.get('q') ?? '';
  const sortParam = params.get('sort');
  const sort = SORTS.some((s) => s.value === sortParam) ? sortParam : 'updated';

  const [input, setInput] = useState(q);
  const debounced = useDebouncedValue(input, 300);
  const lastPushed = useRef(q);

  useEffect(() => {
    if (debounced === lastPushed.current) return;
    lastPushed.current = debounced;
    const next = new URLSearchParams(params);
    if (debounced) next.set('q', debounced);
    else next.delete('q');
    setParams(next, { replace: true });
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = data.filter(
      (r) => !term || [r.title, r.playerName, r.playerTeam, r.playerPosition].some((v) => v.toLowerCase().includes(term)),
    );
    if (sort === 'grade') return [...list].sort((a, b) => b.grade - a.grade);
    if (sort === 'player') return [...list].sort((a, b) => a.playerName.localeCompare(b.playerName));
    return list;
  }, [data, q, sort]);

  function changeSort(value) {
    const next = new URLSearchParams(params);
    if (value === 'updated') next.delete('sort');
    else next.set('sort', value);
    setParams(next, { replace: true });
  }

  return (
    <>
      <div className="toolbar">
        <h1>Scouting reports</h1>
        <Link className="btn" to="/scouting/new">New report</Link>
      </div>
      <p className="muted">Private to your account. Nobody else can see these.</p>

      {location.state?.notice && <p className="notice notice-success" role="status">{location.state.notice}</p>}

      {isPending && <StatusMessage type="loading" message="Loading your reports..." />}
      {isError && <StatusMessage type="error" message={error.message} actionLabel="Try again" onAction={refetch} />}

      {!isPending && !isError && (
        <>
          <div className="stats">
            <StatCard label="Reports" value={summary.count} />
            <StatCard label="Average grade" value={summary.avgGrade == null ? '—' : summary.avgGrade.toFixed(2)} />
            <StatCard label="Highest grade" value={summary.best ? `${summary.best.grade.toFixed(2)} ${summary.best.playerName.split(' ').slice(-1)[0]}` : '—'} />
          </div>

          <div className="filters filters-short">
            <label>
              Search
              <input type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Title, player, team" />
            </label>
            <label>
              Sort by
              <select value={sort} onChange={(e) => changeSort(e.target.value)}>
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
            <button className="btn btn-plain" onClick={() => { setInput(''); setParams({}); }}>Reset</button>
          </div>

          {data.length === 0 ? (
            <StatusMessage type="empty" message="You have no scouting reports yet." actionLabel="Write the first one" onAction={() => navigate('/scouting/new')} />
          ) : visible.length === 0 ? (
            <StatusMessage type="empty" message="No report matches that search." />
          ) : (
            <ul className="grid report-grid">
              {visible.map((r) => <ReportCard key={r.id} report={r} />)}
            </ul>
          )}
        </>
      )}
    </>
  );
}

export default ScoutingList;
