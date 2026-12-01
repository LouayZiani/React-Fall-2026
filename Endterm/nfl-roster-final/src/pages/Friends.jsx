import { useState } from 'react';
import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFriends from '../hooks/useFriends';
import usePredictions from '../hooks/usePredictions';
import StatusMessage from '../components/StatusMessage';

function pickLabel(pick) { return pick.pickSide === 'home' ? pick.home?.name : pick.away?.name; }
export default function Friends() {
  useDocumentTitle('Friends & shared picks');
  const [code, setCode] = useState('');
  const { data: ownPredictions } = usePredictions();
  const { profile, friends, incoming, outgoing, friendPicks, pointsByFriend, sharedIds, loading, busy, error, message, addFriend, respond, toggleShare } = useFriends();
  const [actionError, setActionError] = useState('');
  async function submit(e) { e.preventDefault(); setActionError(''); await addFriend(code); setCode(''); }
  const acceptedIds = new Set(friends.map((f) => f.uid));
  const myPicks = ownPredictions.filter((p) => p.status !== 'pending' || p.kickoff);
  return <>
    <div className="toolbar"><h1>Friends & shared picks</h1><Link className="btn btn-plain" to="/predictions">My predictions</Link></div>
    <p className="muted">Connect with friends, compare game picks and earn friendly Pick'em points. Your virtual-coin balance and stake amounts stay private.</p>
    {loading && <StatusMessage type="loading" message="Loading your friends..." />}
    {(error || actionError) && <p className="field-error" role="alert">{error || actionError}</p>}
    {message && <p className="notice" role="status">{message}</p>}
    {profile && <section className="friend-code-card"><div><h2>Your friend code</h2><p>Share this code with someone so they can send you a request.</p></div><strong>{profile.friendCode}</strong><button className="btn btn-plain" onClick={() => navigator.clipboard?.writeText(profile.friendCode)}>Copy code</button></section>}
    <section className="friend-section"><h2>Add a friend</h2><form className="friend-add-form" onSubmit={submit}><label className="field">Friend code<input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="NFL-ABC123" maxLength={10} required /></label><button className="btn" disabled={busy || !code.trim()}>Send request</button></form></section>
    {!!incoming.length && <section className="friend-section"><h2>Incoming requests ({incoming.length})</h2>{incoming.map((r) => <div className="friend-row" key={r.id}><span>Request from <strong>{r.requester?.displayName || 'NFL fan'}</strong></span><div className="form-actions"><button className="btn" disabled={busy} onClick={() => respond(r.id, true)}>Accept</button><button className="btn btn-plain" disabled={busy} onClick={() => respond(r.id, false)}>Decline</button></div></div>)}</section>}
    {!!outgoing.length && <section className="friend-section"><h2>Pending requests</h2>{outgoing.map((r) => <div className="friend-row" key={r.id}>Waiting for <strong>{r.recipient?.displayName || 'NFL fan'}</strong></div>)}</section>}
    <section className="friend-section"><h2>Your friends ({friends.length})</h2>{!friends.length ? <p className="muted">No friends yet. Share your friend code to get started.</p> : <div className="friend-list">{friends.map((f) => <div className="friend-row" key={f.uid}><div><strong>{f.displayName || 'NFL fan'}</strong><small>{f.friendCode}</small></div><strong>{pointsByFriend[f.uid] || 0} Pick'em pts</strong></div>)}</div>}</section>
    <section className="friend-section"><h2>Share your predictions</h2><p className="muted">Choose which picks appear in your friends' feed. Shared cards never include your stake, coin balance or private notes.</p>
      {!myPicks.length && <p className="muted">You haven't made any predictions yet.</p>}
      <div className="shared-own-list">{myPicks.map((p) => <div className="friend-row" key={p.id}><div><strong>{p.home?.abbr} vs {p.away?.abbr}</strong><small>Your pick: {pickLabel(p)} · {p.status}</small></div><button className={sharedIds.has(p.id) ? 'btn btn-plain' : 'btn'} disabled={busy || !friends.length} onClick={() => toggleShare(p, !sharedIds.has(p.id))}>{sharedIds.has(p.id) ? 'Stop sharing' : 'Share with friends'}</button></div>)}</div>
      {!friends.length && <small className="muted">Accept or add a friend before sharing picks.</small>}
    </section>
    <section className="friend-section"><h2>Friends' picks</h2>{!friendPicks.length ? <p className="muted">When your friends share predictions, they'll appear here.</p> : <div className="shared-picks">{friendPicks.map((p) => <article className="shared-pick-card" key={`${p.friendUid}-${p.id}`}><div className="shared-pick-head"><strong>{friends.find((f) => f.uid === p.friendUid)?.displayName || 'Friend'}</strong><span className={`tag status-${p.status}`}>{p.status}</span></div><h3>{p.home?.abbr} vs {p.away?.abbr}</h3><p>Picked: <strong>{pickLabel(p)}</strong></p><p className="muted">{p.status === 'won' ? '+3 Pick’em points' : p.status === 'push' ? '+1 Pick’em point' : p.status === 'lost' ? 'No points this time' : 'Awaiting final result'}</p></article>)}</div>}</section>
    <p className="muted small-print">Pick'em points are friendly leaderboard points only. They cannot be bought, transferred or exchanged for coins or money.</p>
  </>;
}
