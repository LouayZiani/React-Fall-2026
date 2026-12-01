import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { loadWatchlist, saveWatchlistPlayer, deleteWatchlistPlayer, fetchPlayer } from '../services/service';
import { useReports } from './useReports';

export default function useWatchlist() {
  const { user } = useAuth();
  const uid = user?.uid;
  const { data: reports } = useReports();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    if (!uid) return;
    setLoading(true); setError('');
    try {
      const saved = await loadWatchlist(uid);
      const enriched = await Promise.all(saved.map(async (entry) => {
        try { return { ...entry, player: await fetchPlayer(entry.playerId) }; }
        catch { return { ...entry, player: { id: entry.playerId, name: entry.playerName, team: entry.playerTeam, position: entry.playerPosition, number: entry.jerseyNumber } }; }
      }));
      setItems(enriched);
    } catch (e) { setError(e.message || 'Could not load your watchlist.'); }
    finally { setLoading(false); }
  }, [uid]);
  useEffect(() => { refresh(); }, [refresh]);
  const add = useCallback(async (player) => {
    setBusy(true); setError('');
    try { await saveWatchlistPlayer(uid, player); await refresh(); }
    catch (e) { setError(e.message || 'Could not watch this player.'); throw e; }
    finally { setBusy(false); }
  }, [uid, refresh]);
  const remove = useCallback(async (playerId) => {
    setBusy(true); setError('');
    try { await deleteWatchlistPlayer(uid, playerId); setItems((old) => old.filter((x) => String(x.playerId) !== String(playerId))); }
    catch (e) { setError(e.message || 'Could not remove player.'); }
    finally { setBusy(false); }
  }, [uid]);
  const isWatching = useCallback((playerId) => items.some((x) => String(x.playerId) === String(playerId)), [items]);
  const reportSummary = useCallback((playerId) => {
    const matching = reports.filter((r) => String(r.playerId) === String(playerId));
    return { count: matching.length, avgGrade: matching.length ? matching.reduce((sum, r) => sum + Number(r.grade || 0), 0) / matching.length : null, latest: matching.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] ?? null };
  }, [reports]);
  return { items, loading, busy, error, add, remove, isWatching, reportSummary, refresh };
}
