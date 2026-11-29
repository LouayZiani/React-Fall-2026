// Guests can pick a favourite team without an account. It lives in localStorage and is read through
// this module, so UI components never touch localStorage directly.
const KEY = 'nfl-guest-team';
const EVENT = 'nfl-guest-prefs';

export function getGuestTeamId() {
  try {
    return localStorage.getItem(KEY) || null;
  } catch {
    return null;
  }
}

export function setGuestTeamId(id) {
  try {
    if (id) localStorage.setItem(KEY, String(id));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: the choice just won't persist */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeGuestPrefs(callback) {
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}
