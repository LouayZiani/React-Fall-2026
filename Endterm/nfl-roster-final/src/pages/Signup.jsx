
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import useDocumentTitle from '../hooks/useDocumentTitle';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword, passwordChecks } from '../utils/validators';

function Signup() {
  useDocumentTitle('Sign up');

  const { signup, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  function handleChange(e) {
    clearError();
    setValidationError('');

    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const problem = validateEmail(form.email) || validatePassword(form.password);
    if (problem) {
      setValidationError(problem);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await signup(form.email, form.password);
      navigate('/choose-team', { replace: true });
    } catch (err) {
      // Error is already stored in AuthContext.
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login">
      <form className="form login-card" onSubmit={handleSubmit} noValidate>
        <h1>Create account</h1>

        <FormField label="Email">
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </FormField>

        <FormField label="Password">
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </FormField>

        <ul className="checklist" aria-label="Password rules">
          {passwordChecks(form.password).map((c) => (
            <li key={c.label} className={c.ok ? 'ok' : ''}>{c.ok ? '✓' : '○'} {c.label}</li>
          ))}
        </ul>

        <FormField label="Confirm password">
          <input
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
        </FormField>

        {(error || validationError) && (
          <p className="notice" role="alert">
            {validationError || error}
          </p>
        )}

        <div className="form-actions">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Sign up'}
          </button>
        </div>

        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
