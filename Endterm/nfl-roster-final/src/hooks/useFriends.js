import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  loadMyPublicProfile, findFriendByCode, loadFriendships, requestFriend,
  answerFriendRequest, loadFriendProfiles, loadFriendPicks, sharePick,
} from '../services/service';
import usePredictions from './usePredictions';

export default function useFriends() {
  const { user } = useAuth();
  const uid = user?.uid;
  const { data: myPredictions } = usePredictions();
  const [profile, setProfile] = useState(null);
  const [friendships, setFriendships] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [friendPicks, setFriendPicks] = useState([]);
  const [mySharedPicks, setMySharedPicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    if (!uid) return;
    setLoading(true); setError('');
    try {
      const [mine, links] = await Promise.all([loadMyPublicProfile(uid), loadFriendships(uid)]);
      const accepted = links.filter((x) => x.status === 'accepted');
      const allContactIds = [...new Set(links.map((x) => x.participants.find((id) => id !== uid)).filter(Boolean))];
      const friendIds = accepted.map((x) => x.participants.find((id) => id !== uid)).filter(Boolean);
      const [people, picks, ownPicks] = await Promise.all([
        loadFriendProfiles(allContactIds),
        Promise.all(friendIds.map((id) => loadFriendPicks(id).then((items) => items.map((p) => ({ ...p, friendUid: id }))))),
        loadFriendPicks(uid),
      ]);
      setProfile(mine);
      setFriendships(links);
      setProfiles(Object.fromEntries(people.map((p) => [p.uid, p])));
      setFriendPicks(picks.flat().sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)));
      setMySharedPicks(ownPicks);
    } catch (e) { setError(e.message || 'Could not load friends.'); }
    finally { setLoading(false); }
  }, [uid]);

  useEffect(() => { refresh(); }, [refresh]);

  const addFriend = useCallback(async (code) => {
    setBusy(true); setError(''); setMessage('');
    try {
      const target = await findFriendByCode(code);
      await requestFriend(uid, target.uid);
      setMessage(`Friend request sent to ${target.displayName}.`);
      await refresh();
    } catch (e) { setError(e.message || 'Could not send friend request.'); }
    finally { setBusy(false); }
  }, [uid, refresh]);

  const respond = useCallback(async (id, accept) => {
    setBusy(true); setError('');
    try { await answerFriendRequest(uid, id, accept); setMessage(accept ? 'Friend request accepted.' : 'Request declined.'); await refresh(); }
    catch (e) { setError(e.message || 'Could not update request.'); }
    finally { setBusy(false); }
  }, [uid, refresh]);

  const toggleShare = useCallback(async (prediction, enabled) => {
    setBusy(true); setError('');
    try { await sharePick(uid, prediction, enabled); setMessage(enabled ? 'Pick shared with your friends.' : 'Pick removed from your friends feed.'); await refresh(); }
    catch (e) { setError(e.message || 'Could not update sharing.'); }
    finally { setBusy(false); }
  }, [uid, refresh]);

  const incoming = useMemo(() => friendships.filter((f) => f.status === 'pending' && f.recipientUid === uid).map((f) => ({ ...f, requester: profiles[f.requesterUid] })), [friendships, profiles, uid]);
  const outgoing = useMemo(() => friendships.filter((f) => f.status === 'pending' && f.requesterUid === uid).map((f) => ({ ...f, recipient: profiles[f.recipientUid] })), [friendships, profiles, uid]);
  const friends = useMemo(() => friendships.filter((f) => f.status === 'accepted').map((f) => {
    const friendUid = f.participants.find((id) => id !== uid);
    return { ...profiles[friendUid], friendshipId: f.id, uid: friendUid };
  }), [friendships, profiles, uid]);

  const pointsByFriend = useMemo(() => friendPicks.reduce((acc, pick) => {
    const points = pick.status === 'won' ? 3 : pick.status === 'push' ? 1 : 0;
    acc[pick.friendUid] = (acc[pick.friendUid] ?? 0) + points;
    return acc;
  }, {}), [friendPicks]);

  const sharedIds = useMemo(() => new Set(mySharedPicks.map((p) => p.id)), [mySharedPicks]);
  return { profile, friendships, friends, incoming, outgoing, friendPicks, pointsByFriend, sharedIds, myPredictions, loading, busy, error, message, addFriend, respond, toggleShare, refresh };
}
