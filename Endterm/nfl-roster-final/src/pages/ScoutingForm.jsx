import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useReport, useReportMutations } from '../hooks/useReports';
import { usePlayer } from '../hooks/usePlayers';
import PlayerPicker from '../components/PlayerPicker';
import FormField from '../components/FormField';
import StatusMessage from '../components/StatusMessage';
import NotFound from './NotFound';
import { validateReport, gradeLabel } from '../utils/validators';
import { fileToResizedDataUrl, checkImageFile } from '../services/imageService';
import { GRADE_MIN, GRADE_MAX } from '../models/schemas';

const EMPTY = {
  title: '', player: null, grade: '6.00', overview: '', strengths: '', weaknesses: '', bottomLine: '', comparison: '', imageData: null,
};

const fromReport = (r) => ({
  title: r.title,
  player: { id: r.playerId, name: r.playerName, team: r.playerTeam, position: r.playerPosition },
  grade: String(r.grade),
  overview: r.overview,
  strengths: r.strengths.join('\n'),
  weaknesses: r.weaknesses.join('\n'),
  bottomLine: r.bottomLine,
  comparison: r.comparison,
  imageData: r.imageData,
});

function ReportEditor({ existing }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { create, update, reset, isPending, error: mutationError } = useReportMutations();
  const presetId = existing ? '' : params.get('player') ?? '';
  const { data: presetPlayer } = usePlayer(presetId);

  const [form, setForm] = useState(existing ? fromReport(existing) : EMPTY);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');
  const [imageBusy, setImageBusy] = useState(false);
  const fileRef = useRef(null);

  useDocumentTitle(existing ? 'Edit report' : 'New report');
  useEffect(() => { reset(); return () => reset(); }, [reset]);

  // ?player=12 from a player page: preselect that player
  useEffect(() => {
    if (presetPlayer && !form.player) {
      setForm((f) => ({ ...f, player: { id: presetPlayer.id, name: presetPlayer.name, team: presetPlayer.team, position: presetPlayer.position } }));
    }
  }, [presetPlayer]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const onChange = (e) => set(e.target.name, e.target.value);

  async function onFile(e) {
    const file = e.target.files?.[0];
    setImageError('');
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) { setImageError(problem); e.target.value = ''; return; }
    setImageBusy(true);
    try {
      set('imageData', await fileToResizedDataUrl(file));
    } catch (err) {
      setImageError(err.message);
    } finally {
      setImageBusy(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateReport(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      const saved = existing ? await update(existing.id, form) : await create(form);
      navigate(`/scouting/${saved.id}`, { replace: true, state: { notice: existing ? 'Report updated.' : 'Report saved.' } });
    } catch {
      /* the error is in the store and shown below */
    }
  }

  return (
    <form className="form report-form" onSubmit={handleSubmit} noValidate>
      <div className="crumbs">
        <Link className="btn btn-plain" to={existing ? `/scouting/${existing.id}` : '/scouting'}>Back</Link>
      </div>
      <h1>{existing ? 'Edit scouting report' : 'New scouting report'}</h1>
      <p className="muted">Format follows public draft reports (overview, strengths, weaknesses, bottom line, grade).</p>

      <FormField label="Title" error={errors.title}>
        <input name="title" value={form.title} onChange={onChange} maxLength={80} placeholder="e.g. Week 12 tape: coverage vs the blitz" />
      </FormField>

      <div className="field">
        <span>Player</span>
        <PlayerPicker value={form.player} onChange={(p) => set('player', p)} error={errors.player} />
      </div>

      <FormField label={`Grade (${GRADE_MIN.toFixed(2)} to ${GRADE_MAX.toFixed(2)}) · ${form.grade !== '' && !Number.isNaN(Number(form.grade)) ? gradeLabel(form.grade) : ''}`} error={errors.grade}>
        <input name="grade" type="number" step="0.01" min={GRADE_MIN} max={GRADE_MAX} value={form.grade} onChange={onChange} />
      </FormField>

      <FormField label="Overview" error={errors.overview}>
        <textarea name="overview" rows="3" maxLength={600} value={form.overview} onChange={onChange} />
      </FormField>

      <div className="form-grid">
        <FormField label="Strengths (one per line)" error={errors.strengths}>
          <textarea name="strengths" rows="5" value={form.strengths} onChange={onChange} />
        </FormField>
        <FormField label="Weaknesses (one per line)" error={errors.weaknesses}>
          <textarea name="weaknesses" rows="5" value={form.weaknesses} onChange={onChange} />
        </FormField>
      </div>

      <FormField label="Bottom line" error={errors.bottomLine}>
        <textarea name="bottomLine" rows="2" maxLength={400} value={form.bottomLine} onChange={onChange} />
      </FormField>

      <FormField label="NFL comparison (optional)" error={errors.comparison}>
        <input name="comparison" value={form.comparison} onChange={onChange} maxLength={80} placeholder="A player he plays like" />
      </FormField>

      <div className="field">
        <span>Report image (optional)</span>
        <p className="muted small">A screenshot or photo of the report or a play. JPG, PNG or WebP, it is shrunk before saving.</p>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} disabled={imageBusy} />
        {imageBusy && <span className="muted">Processing image...</span>}
        {imageError && <span className="field-error">{imageError}</span>}
        {form.imageData && (
          <div className="image-preview">
            <img src={form.imageData} alt="Report preview" />
            <button type="button" className="btn btn-plain btn-small" onClick={() => { set('imageData', null); if (fileRef.current) fileRef.current.value = ''; }}>
              Remove image
            </button>
          </div>
        )}
      </div>

      {mutationError && <p className="notice" role="alert">{mutationError.message}</p>}

      <div className="form-actions">
        <button className="btn" type="submit" disabled={isPending || imageBusy}>
          {isPending ? 'Saving...' : existing ? 'Save changes' : 'Save report'}
        </button>
        <Link className="btn btn-plain" to={existing ? `/scouting/${existing.id}` : '/scouting'}>Cancel</Link>
      </div>
    </form>
  );
}

function EditLoader({ id }) {
  const { data, isPending, isError, error, refetch } = useReport(id);
  if (isPending) return <StatusMessage type="loading" message="Loading report..." />;
  if (isError && error?.status === 404) return <NotFound />;
  if (isError) return <StatusMessage type="error" message={error.message} actionLabel="Try again" onAction={refetch} />;
  return <ReportEditor key={data.id} existing={data} />;
}

function ScoutingForm() {
  const { id } = useParams();
  return id ? <EditLoader id={id} /> : <ReportEditor />;
}

export default ScoutingForm;
