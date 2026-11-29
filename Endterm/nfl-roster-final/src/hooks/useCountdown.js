import { useEffect, useState } from 'react';
import { splitDuration } from '../utils/format';

// Ticks once a second until the target time is reached.
export default function useCountdown(targetIso) {
  const target = targetIso ? Date.parse(targetIso) : null;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (target == null) return undefined;
    setNow(Date.now());
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= target) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  const remaining = target == null ? 0 : target - now;
  return { ...splitDuration(remaining), remaining, isPast: target != null && remaining <= 0 };
}
