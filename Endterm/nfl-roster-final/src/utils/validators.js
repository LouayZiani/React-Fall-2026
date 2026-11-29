import { GRADE_MIN, GRADE_MAX, MIN_STAKE } from '../models/schemas';

// Password rules from the assignment: 8+ characters, at least one number, at least one special character.
export function validateEmail(email) {
  if (!email.trim()) return 'Email is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(password) {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/\d/.test(password)) return 'Password must contain at least one number.';
  if (!/[^A-Za-z0-9\s]/.test(password)) return 'Password must contain at least one special character (for example ! ? # $).';
  return '';
}

export function passwordChecks(password) {
  return [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'One number', ok: /\d/.test(password) },
    { label: 'One special character', ok: /[^A-Za-z0-9\s]/.test(password) },
  ];
}

export const splitLines = (text) =>
  String(text ?? '').split('\n').map((l) => l.replace(/^[-•—\s]+/, '').trim()).filter(Boolean);

export function validateReport(form) {
  const errors = {};
  const title = form.title.trim();
  if (title.length < 3) errors.title = 'Give the report a title (at least 3 characters).';
  else if (title.length > 80) errors.title = 'Title can be at most 80 characters.';

  if (!form.player) errors.player = 'Pick the player this report is about.';

  const grade = Number(form.grade);
  if (form.grade === '' || Number.isNaN(grade)) errors.grade = 'Enter a grade.';
  else if (grade < GRADE_MIN || grade > GRADE_MAX) errors.grade = `Grade must be between ${GRADE_MIN.toFixed(2)} and ${GRADE_MAX.toFixed(2)}.`;

  if (form.overview.length > 600) errors.overview = 'Overview can be at most 600 characters.';
  if (form.bottomLine.length > 400) errors.bottomLine = 'Bottom line can be at most 400 characters.';
  if (form.comparison.length > 80) errors.comparison = 'Comparison can be at most 80 characters.';

  const strengths = splitLines(form.strengths);
  const weaknesses = splitLines(form.weaknesses);
  if (strengths.length === 0) errors.strengths = 'Add at least one strength (one per line).';
  else if (strengths.length > 8) errors.strengths = 'At most 8 strengths.';
  if (weaknesses.length === 0) errors.weaknesses = 'Add at least one weakness (one per line).';
  else if (weaknesses.length > 8) errors.weaknesses = 'At most 8 weaknesses.';
  if ([...strengths, ...weaknesses].some((l) => l.length > 200)) errors.strengths = errors.strengths || 'Keep each line under 200 characters.';

  return errors;
}

export function validateStake(stake, bankroll) {
  const n = Number(stake);
  if (!Number.isInteger(n)) return 'Stake must be a whole number of coins.';
  if (n < MIN_STAKE) return `Minimum stake is ${MIN_STAKE} coins.`;
  if (n > bankroll) return `You only have ${bankroll} coins.`;
  return '';
}

// NFL.com-inspired labels for the prospect grade. Bands are approximate, see README.
export function gradeLabel(grade) {
  const g = Number(grade);
  if (g >= 7) return 'Pro Bowl to All-Pro talent';
  if (g >= 6.5) return 'Plus starter';
  if (g >= 6.3) return 'Will become a good starter';
  if (g >= 6) return 'Good backup with starter potential';
  if (g >= 5.6) return 'Average backup or special-teamer';
  return 'Priority free agent or lower';
}
