import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';
import { gradeLabel } from '../utils/validators';

function ReportCard({ report }) {
  return (
    <li>
      <Link className="report-card" to={`/scouting/${report.id}`}>
        {report.imageData ? (
          <img className="report-thumb" src={report.imageData} alt="" />
        ) : (
          <span className="report-thumb report-thumb-empty" aria-hidden="true">{report.playerPosition}</span>
        )}
        <span className="report-body">
          <span className="card-name">{report.title}</span>
          <span className="card-team">{report.playerName} · {report.playerPosition} · {report.playerTeam}</span>
          <span className="card-meta">
            <span className="tag">{Number(report.grade).toFixed(2)}</span>
            <span>{gradeLabel(report.grade)}</span>
          </span>
          <span className="muted small">Updated {formatDate(report.updatedAt)}</span>
        </span>
      </Link>
    </li>
  );
}

export default ReportCard;
