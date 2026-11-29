export const formatKickoff = (iso) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(new Date(iso));

export const formatShortKickoff = (iso) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(iso));

export const formatDate = (ms) =>
  ms ? new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(ms)) : '';

export const formatCoins = (n) => `${Math.round(n).toLocaleString('en-US')} coins`;

export const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

export function splitDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

// ESPN's season year: Jan and Feb still belong to the season that started the previous September.
export const currentSeasonYear = (now = new Date()) => (now.getMonth() <= 1 ? now.getFullYear() - 1 : now.getFullYear());
