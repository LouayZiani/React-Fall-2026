// Per-user persistent data in Firestore. Everything lives under users/{uid}, and firestore.rules only lets
// the signed-in owner read or write that subtree.
//
//   users/{uid}                      profile: favouriteTeamId, bankroll (virtual coins)
//   users/{uid}/reports/{id}         scouting reports   (secondary entity, full CRUD)
//   users/{uid}/predictions/{gameId} game predictions   (third resource)
import {
  collection, deleteDoc, doc, getDoc, getDocs, increment, orderBy, query, runTransaction, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { ApiError } from './apiError';
import { STARTING_COINS } from '../models/schemas';
import { splitLines } from '../utils/validators';
import { computeOutcome } from '../utils/predictions';

const asMs = (v) => (typeof v === 'number' ? v : v?.toMillis ? v.toMillis() : null);

function assertOnline() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError('You are offline. Reconnect to save changes.', 0);
  }
}

/* ---------------------------------- profile ---------------------------------- */

const normalizeProfile = (uid, d) => ({
  uid,
  email: d.email ?? '',
  favoriteTeamId: d.favoriteTeamId ?? null,
  bankroll: typeof d.bankroll === 'number' ? d.bankroll : STARTING_COINS,
  createdAt: asMs(d.createdAt),
});

// Reads the profile and creates it the first time a user signs in.
export async function getProfile(uid, seed = {}) {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await ensurePublicProfile(uid, snap.data());
    return normalizeProfile(uid, snap.data());
  }

  assertOnline();
  const fresh = {
    email: seed.email ?? '',
    favoriteTeamId: seed.favoriteTeamId ?? null,
    bankroll: STARTING_COINS,
    createdAt: Date.now(),
  };
  await setDoc(ref, fresh);
  await ensurePublicProfile(uid, fresh);
  return normalizeProfile(uid, fresh);
}

export async function updateProfile(uid, patch) {
  assertOnline();
  const allowed = {};
  if ('favoriteTeamId' in patch) allowed.favoriteTeamId = patch.favoriteTeamId ? String(patch.favoriteTeamId) : null;
  await updateDoc(doc(db, 'users', uid), allowed);
  const snap = await getDoc(doc(db, 'users', uid));
  return normalizeProfile(uid, snap.data());
}

/* ------------------------------ scouting reports ------------------------------ */

const reportsCol = (uid) => collection(db, 'users', uid, 'reports');

const normalizeReport = (id, d) => ({
  id,
  title: d.title ?? '',
  playerId: d.playerId,
  playerName: d.playerName ?? '',
  playerTeam: d.playerTeam ?? '',
  playerPosition: d.playerPosition ?? '',
  grade: d.grade,
  overview: d.overview ?? '',
  strengths: d.strengths ?? [],
  weaknesses: d.weaknesses ?? [],
  bottomLine: d.bottomLine ?? '',
  comparison: d.comparison ?? '',
  imageData: d.imageData ?? null,
  createdAt: asMs(d.createdAt),
  updatedAt: asMs(d.updatedAt),
});

// form values -> the fields that are allowed in the document
function reportFields(data) {
  return {
    title: data.title.trim(),
    playerId: data.player.id,
    playerName: data.player.name,
    playerTeam: data.player.team,
    playerPosition: data.player.position,
    grade: Math.round(Number(data.grade) * 100) / 100,
    overview: data.overview.trim(),
    strengths: splitLines(data.strengths),
    weaknesses: splitLines(data.weaknesses),
    bottomLine: data.bottomLine.trim(),
    comparison: data.comparison.trim(),
    imageData: data.imageData ?? null,
  };
}

export async function listReports(uid) {
  const snap = await getDocs(query(reportsCol(uid), orderBy('updatedAt', 'desc')));
  return snap.docs.map((d) => normalizeReport(d.id, d.data()));
}

export async function getReport(uid, id) {
  const snap = await getDoc(doc(db, 'users', uid, 'reports', id));
  if (!snap.exists()) throw new ApiError('Report not found.', 404);
  return normalizeReport(snap.id, snap.data());
}

export async function createReport(uid, data) {
  assertOnline();
  const ref = doc(reportsCol(uid));
  const now = Date.now();
  const payload = { ...reportFields(data), createdAt: now, updatedAt: now };
  await setDoc(ref, payload);
  return normalizeReport(ref.id, payload);
}

export async function updateReport(uid, id, data) {
  assertOnline();
  const ref = doc(db, 'users', uid, 'reports', id);
  const existing = await getDoc(ref);
  if (!existing.exists()) throw new ApiError('Report not found.', 404);
  const payload = { ...reportFields(data), updatedAt: Date.now() };
  await updateDoc(ref, payload);
  return normalizeReport(id, { ...existing.data(), ...payload });
}

export async function deleteReport(uid, id) {
  assertOnline();
  await deleteDoc(doc(db, 'users', uid, 'reports', id));
  return id;
}

/* -------------------------------- predictions -------------------------------- */

const predictionsCol = (uid) => collection(db, 'users', uid, 'predictions');

const normalizePrediction = (id, d) => ({
  id,
  gameId: d.gameId ?? id,
  kickoff: d.kickoff,
  week: d.week ?? null,
  home: d.home,
  away: d.away,
  pickSide: d.pickSide,
  stake: d.stake,
  keyPlayerId: d.keyPlayerId ?? null,
  keyPlayerName: d.keyPlayerName ?? null,
  note: d.note ?? '',
  status: d.status ?? 'pending',
  payout: d.payout ?? 0,
  finalScore: d.finalScore ?? null,
  createdAt: asMs(d.createdAt),
  settledAt: asMs(d.settledAt),
});

export async function listPredictions(uid) {
  const snap = await getDocs(query(predictionsCol(uid), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => normalizePrediction(d.id, d.data()));
}

const teamSnapshot = (t) => ({ id: t.id, abbr: t.abbr, name: t.name, logo: t.logo });

// Business operation: takes the stake out of the bankroll and records the pick. One transaction, so the
// bankroll and the prediction can never get out of step. The document id is the game id, so a game can
// only be predicted once.
export async function placePrediction(uid, { game, pickSide, stake, note, keyPlayer }) {
  assertOnline();
  const userRef = doc(db, 'users', uid);
  const predRef = doc(db, 'users', uid, 'predictions', game.id);

  const payload = {
    gameId: game.id,
    kickoff: game.date,
    week: game.week,
    home: teamSnapshot(game.home),
    away: teamSnapshot(game.away),
    pickSide,
    stake,
    keyPlayerId: keyPlayer?.id ?? null,
    keyPlayerName: keyPlayer?.name ?? null,
    note: (note ?? '').trim(),
    status: 'pending',
    payout: 0,
    finalScore: null,
    createdAt: Date.now(),
    settledAt: null,
  };

  await runTransaction(db, async (tx) => {
    const [userSnap, predSnap] = await Promise.all([tx.get(userRef), tx.get(predRef)]);
    if (!userSnap.exists()) throw new ApiError('Your profile has not loaded yet. Reload the page.', 404);
    if (predSnap.exists()) throw new ApiError('You already made a prediction for this game.', 409);
    if (Date.now() >= Date.parse(game.date)) throw new ApiError('This game has already kicked off.', 400);
    const bankroll = userSnap.data().bankroll ?? 0;
    if (stake > bankroll) throw new ApiError(`Not enough coins. You have ${bankroll}.`, 400);
    tx.set(predRef, payload);
    tx.update(userRef, { bankroll: increment(-stake) });
  });

  return normalizePrediction(game.id, payload);
}

// Deleting a pending prediction before kickoff refunds the stake.
export async function cancelPrediction(uid, id) {
  assertOnline();
  const userRef = doc(db, 'users', uid);
  const predRef = doc(db, 'users', uid, 'predictions', id);
  const sharedRef = doc(db, 'users', uid, 'sharedPredictions', id);
  await runTransaction(db, async (tx) => {
    const [predSnap, sharedSnap] = await Promise.all([tx.get(predRef), tx.get(sharedRef)]);
    if (!predSnap.exists()) throw new ApiError('Prediction not found.', 404);
    const p = predSnap.data();
    if (p.status !== 'pending') throw new ApiError('This prediction is already settled.', 409);
    if (Date.now() >= Date.parse(p.kickoff)) throw new ApiError('Predictions are locked once the game kicks off.', 400);
    tx.delete(predRef);
    if (sharedSnap.exists()) tx.delete(sharedRef);
    tx.update(userRef, { bankroll: increment(p.stake) });
  });
  return id;
}

// Settles a pending prediction against the final score and pays out. Safe to call twice: the transaction
// re-reads the status and does nothing if another tab settled it first.
export async function settlePrediction(uid, id, game) {
  assertOnline();
  const userRef = doc(db, 'users', uid);
  const predRef = doc(db, 'users', uid, 'predictions', id);

  return runTransaction(db, async (tx) => {
    const sharedRef = doc(db, 'users', uid, 'sharedPredictions', id);
    const [predSnap, sharedSnap] = await Promise.all([tx.get(predRef), tx.get(sharedRef)]);
    if (!predSnap.exists()) throw new ApiError('Prediction not found.', 404);
    const current = normalizePrediction(id, predSnap.data());
    if (current.status !== 'pending') return current;

    const outcome = computeOutcome(current, game);
    if (!outcome) return current; // not final yet
    const settledAt = Date.now();
    tx.update(predRef, { ...outcome, settledAt });
    if (sharedSnap.exists()) tx.update(sharedRef, { ...outcome, settledAt });
    if (outcome.payout > 0) tx.update(userRef, { bankroll: increment(outcome.payout) });
    return { ...current, ...outcome, settledAt };
  });
}


/* -------------------------- friends and shared picks -------------------------- */

const publicProfileRef = (uid) => doc(db, 'publicProfiles', uid);
const friendshipsCol = collection(db, 'friendships');
const publicFriendCode = () => `NFL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
const friendshipId = (a, b) => [String(a), String(b)].sort().join('_');

async function ensurePublicProfile(uid, profile) {
  const ref = publicProfileRef(uid);
  const snap = await getDoc(ref);
  if (snap.exists() && snap.data().friendCode) return snap.data();
  const friendCode = publicFriendCode();
  const displayName = (profile.email || 'NFL fan').split('@')[0].slice(0, 24);
  const payload = { uid, friendCode, displayName, updatedAt: Date.now() };
  await setDoc(ref, payload, { merge: true });
  return payload;
}

export async function getMyPublicProfile(uid) {
  const snap = await getDoc(publicProfileRef(uid));
  if (!snap.exists()) {
    const profile = await getProfile(uid);
    const created = await getDoc(publicProfileRef(uid));
    return created.exists() ? created.data() : ensurePublicProfile(uid, profile);
  }
  return snap.data();
}

export async function findPublicProfileByCode(code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!/^NFL-[A-Z0-9]{6}$/.test(normalized)) {
    throw new ApiError('Enter a valid friend code, for example NFL-ABC123.', 400);
  }
  const snap = await getDocs(query(collection(db, 'publicProfiles'), where('friendCode', '==', normalized)));
  if (snap.empty) throw new ApiError('No account was found with that friend code.', 404);
  const result = snap.docs[0].data();
  return { uid: result.uid, displayName: result.displayName, friendCode: result.friendCode };
}

export async function listFriendships(uid) {
  const snap = await getDocs(query(friendshipsCol, where('participants', 'array-contains', uid)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function sendFriendRequest(uid, targetUid) {
  assertOnline();
  if (!uid || !targetUid || uid === targetUid) throw new ApiError('You cannot add yourself.', 400);
  const id = friendshipId(uid, targetUid);
  const ref = doc(db, 'friendships', id);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    const status = existing.data().status;
    if (status === 'accepted') throw new ApiError('You are already friends.', 409);
    if (status === 'pending') throw new ApiError('A friend request already exists for this account.', 409);
  }
  const target = await getDoc(publicProfileRef(targetUid));
  if (!target.exists()) throw new ApiError('This profile is no longer available.', 404);
  const payload = {
    participants: [uid, targetUid],
    requesterUid: uid,
    recipientUid: targetUid,
    status: 'pending',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await setDoc(ref, payload);
  return { id, ...payload };
}

export async function respondToFriendRequest(uid, id, accept) {
  assertOnline();
  const ref = doc(db, 'friendships', id);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new ApiError('Friend request not found.', 404);
  const current = snap.data();
  if (current.recipientUid !== uid || current.status !== 'pending') {
    throw new ApiError('This request can no longer be changed.', 409);
  }
  const status = accept ? 'accepted' : 'declined';
  await updateDoc(ref, { status, updatedAt: Date.now() });
  return { id, ...current, status, updatedAt: Date.now() };
}

export async function getPublicFriendProfiles(uids) {
  const profiles = await Promise.all(uids.map(async (id) => {
    const snap = await getDoc(publicProfileRef(id));
    return snap.exists() ? snap.data() : { uid: id, displayName: 'NFL fan', friendCode: '' };
  }));
  return profiles;
}

export async function listFriendSharedPredictions(friendUid) {
  const snap = await getDocs(query(
    collection(db, 'users', friendUid, 'sharedPredictions'),
    orderBy('createdAt', 'desc'),
  ));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Only a sanitized read-only snapshot is shared; stake, bankroll and private notes are never exposed.
export async function setPredictionShared(uid, prediction, shouldShare) {
  assertOnline();
  const ref = doc(db, 'users', uid, 'sharedPredictions', prediction.id);
  if (!shouldShare) {
    await deleteDoc(ref);
    return false;
  }
  const payload = {
    ownerUid: uid,
    gameId: prediction.gameId,
    kickoff: prediction.kickoff,
    week: prediction.week ?? null,
    home: prediction.home,
    away: prediction.away,
    pickSide: prediction.pickSide,
    status: prediction.status,
    finalScore: prediction.finalScore ?? null,
    createdAt: prediction.createdAt ?? Date.now(),
    settledAt: prediction.settledAt ?? null,
  };
  await setDoc(ref, payload);
  return true;
}

/* -------------------------------- player watchlist ------------------------------- */

const watchlistCol = (uid) => collection(db, 'users', uid, 'watchlist');

export async function listWatchlist(uid) {
  const snap = await getDocs(query(watchlistCol(uid), orderBy('addedAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addToWatchlist(uid, player) {
  assertOnline();
  const ref = doc(db, 'users', uid, 'watchlist', String(player.id));
  const snap = await getDoc(ref);
  if (snap.exists()) return { id: String(player.id), ...snap.data(), alreadyWatching: true };
  const payload = {
    playerId: String(player.id),
    playerName: player.name,
    playerTeam: player.team,
    playerPosition: player.position,
    jerseyNumber: player.number,
    addedAt: Date.now(),
    note: '',
  };
  await setDoc(ref, payload);
  return { id: String(player.id), ...payload };
}

export async function removeFromWatchlist(uid, playerId) {
  assertOnline();
  await deleteDoc(doc(db, 'users', uid, 'watchlist', String(playerId)));
  return String(playerId);
}
