import { useState } from 'react';

// Two-step button for destructive actions: first click asks, second click does it.
function ConfirmButton({ label, confirmLabel = 'Yes, delete', onConfirm, disabled, className = 'btn btn-danger' }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className={className} disabled={disabled} onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }

  return (
    <span className="confirm-inline" role="group" aria-label="Confirm">
      <button type="button" className={className} disabled={disabled} onClick={() => { setAsking(false); onConfirm(); }}>
        {confirmLabel}
      </button>
      <button type="button" className="btn btn-plain" onClick={() => setAsking(false)}>Keep it</button>
    </span>
  );
}

export default ConfirmButton;
