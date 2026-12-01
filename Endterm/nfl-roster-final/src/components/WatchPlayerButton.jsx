import { useState } from 'react';
import useWatchlist from '../hooks/useWatchlist';

export default function WatchPlayerButton({ player }) {
  const { add, remove, isWatching, busy } = useWatchlist();
  const [notice, setNotice] = useState('');
  const watching = isWatching(player.id);
  async function toggle() {
    setNotice('');
    try {
      if (watching) { await remove(player.id); setNotice('Removed from your watchlist.'); }
      else { await add(player); setNotice('Player added to your watchlist.'); }
    } catch (e) { setNotice(e.message); }
  }
  return <div className="watch-button-wrap"><button className={watching ? 'btn btn-plain' : 'btn'} onClick={toggle} disabled={busy}>{watching ? '★ Watching' : '☆ Add to watchlist'}</button>{notice && <small role="status">{notice}</small>}</div>;
}
