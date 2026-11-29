import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useReport, useReportMutations } from '../hooks/useReports';
import { usePlayer } from '../hooks/usePlayers';
import StatusMessage from '../components/StatusMessage';
import ConfirmButton from '../components/ConfirmButton';
import TeamLogo from '../components/TeamLogo';
import NotFound from './NotFound';
import { teamByName } from '../data/nflTeams';
import { teamSlug } from '../constants';
import { formatDate } from '../utils/format';
import { gradeLabel } from '../utils/validators';

function ReportView({ report }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { remove, isPending } = useReportMutations();
  const { data: player } = usePlayer(report.playerId);
  const [deleteError, setDeleteError] = useState('');
  const teamInfo = teamByName(report.playerTeam);

  useDocumentTitle(report.title);

  async function handleDelete() {
    setDeleteError('');
    try {
      await remove(report.id);
      navigate('/scouting', { replace: true, state: { notice: 'Report deleted.' } });
    } catch (err) {
      setDeleteError(err.message);
    }
  }

  return (
    <article className="detail">
      <div className="crumbs">
        <Link className="btn btn-plain" to="/scouting">All reports</Link>
      </div>
      {location.state?.notice && <p className="notice notice-success" role="status">{location.state.notice}</p>}

      <h1>{report.title}</h1>

      <div className="player-banner">
        {player?.headshot ? (
          <img className="player-banner-photo" src={player.headshot} alt={player.name} referrerPolicy="no-referrer" />
        ) : (
          <span className="player-banner-photo player-banner-empty" aria-hidden="true">{report.playerPosition}</span>
        )}
        <div>
          <h2>{report.playerName}</h2>
          <p>
            {report.playerPosition} · {teamInfo && <TeamLogo team={{ abbr: teamInfo.abbr, name: teamInfo.name }} size={22} />}{' '}
            <Link to={`/teams/${teamSlug(report.playerTeam)}`}>{report.playerTeam}</Link>
          </p>
          <Link className="btn" to={`/players/${report.playerId}`}>Open player profile</Link>
        </div>
        <div className="grade-box">
          <span className="grade-value">{Number(report.grade).toFixed(2)}</span>
          <span className="grade-label">{gradeLabel(report.grade)}</span>
        </div>
      </div>

      <div className="detail-body">
        <div>
          {report.overview && (<><h3>Overview</h3><p>{report.overview}</p></>)}
          <div className="form-grid">
            <section>
              <h3>Strengths</h3>
              <ul className="plus-list">{report.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </section>
            <section>
              <h3>Weaknesses</h3>
              <ul className="minus-list">{report.weaknesses.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </section>
          </div>
          {report.bottomLine && (<><h3>Bottom line</h3><p>{report.bottomLine}</p></>)}
          {report.comparison && <p><span className="muted">NFL comparison:</span> <strong>{report.comparison}</strong></p>}
          <p className="muted small">Written {formatDate(report.createdAt)} · updated {formatDate(report.updatedAt)}</p>
        </div>
        {report.imageData && <img className="report-image" src={report.imageData} alt={`Uploaded for ${report.title}`} />}
      </div>

      {deleteError && <p className="notice" role="alert">{deleteError}</p>}
      <div className="detail-actions">
        <Link className="btn" to={`/scouting/${report.id}/edit`}>Edit</Link>
        <ConfirmButton label="Delete" disabled={isPending} onConfirm={handleDelete} />
      </div>
    </article>
  );
}

function ScoutingDetail() {
  const { id } = useParams();
  const { data, isPending, isError, error, refetch } = useReport(id);

  if (isPending) return <StatusMessage type="loading" message="Loading report..." />;
  if (isError && error?.status === 404) return <NotFound />;
  if (isError) return <StatusMessage type="error" message={error.message} actionLabel="Try again" onAction={refetch} />;
  return <ReportView report={data} />;
}

export default ScoutingDetail;
