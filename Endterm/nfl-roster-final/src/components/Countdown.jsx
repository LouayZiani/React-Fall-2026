import { useEffect } from 'react';
import useCountdown from '../hooks/useCountdown';

const pad = (n) => String(n).padStart(2, '0');

function Countdown({ target, onZero }) {
  const { days, hours, minutes, seconds, isPast } = useCountdown(target);

  useEffect(() => {
    if (isPast) onZero?.();
  }, [isPast]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isPast) {
    return <p className="countdown-done" role="status">Kickoff!</p>;
  }

  const tiles = [
    ['Days', days],
    ['Hours', hours],
    ['Minutes', minutes],
    ['Seconds', seconds],
  ];

  return (
    <div className="countdown" role="timer" aria-label={`${days} days, ${hours} hours and ${minutes} minutes until kickoff`}>
      {tiles.map(([label, value]) => (
        <div className="countdown-tile" key={label}>
          <span className="countdown-value">{pad(value)}</span>
          <span className="countdown-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default Countdown;
