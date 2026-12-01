//this is the place components get data from. every fct returns a Promise. so its not hardcoded data it acts like an API
import * as api from '../api/playersApi';
import * as espn from '../api/espnApi';
import * as user from '../api/userApi';
import { PAGE_SIZE } from '../constants';

// players, teams, stats (simulated REST API)
export const fetchPlayers = (params) => api.getPlayers({ pageSize: PAGE_SIZE, ...params });
export const fetchPlayer = (id) => api.getPlayerById(id);
export const createPlayer = (data) => api.addPlayer(data);
export const fetchRandomPlayerId = () => api.getRandomPlayerId();
export const fetchPlayerOptions = () => api.getPlayerOptions();
export const fetchStats = (filters) => api.getStats(filters);
export const fetchTeams = () => api.getTeamSummaries();
export const fetchTeam = (slug) => api.getTeam(slug);

// real NFL data (ESPN public API)
export const fetchNflTeams = () => espn.getNflTeams();
export const fetchTeamGames = (teamId) => espn.getTeamGames(teamId);
export const fetchUpcomingGames = (days) => espn.getUpcomingGames(days);
export const fetchGameResult = (gameId, kickoff) => espn.getGameResult(gameId, kickoff);
export const nflFallbackTeams = () => espn.fallbackTeams();

// per-user data (Firestore)
export const loadProfile = (uid, seed) => user.getProfile(uid, seed);
export const saveProfile = (uid, patch) => user.updateProfile(uid, patch);
export const loadReports = (uid) => user.listReports(uid);
export const loadReport = (uid, id) => user.getReport(uid, id);
export const saveNewReport = (uid, data) => user.createReport(uid, data);
export const saveReport = (uid, id, data) => user.updateReport(uid, id, data);
export const removeReport = (uid, id) => user.deleteReport(uid, id);
export const loadPredictions = (uid) => user.listPredictions(uid);
export const makePrediction = (uid, data) => user.placePrediction(uid, data);
export const removePrediction = (uid, id) => user.cancelPrediction(uid, id);
export const settleGame = (uid, id, game) => user.settlePrediction(uid, id, game);


// Friends, shared picks and player watchlist (Firestore)
export const loadMyPublicProfile = (uid) => user.getMyPublicProfile(uid);
export const findFriendByCode = (code) => user.findPublicProfileByCode(code);
export const loadFriendships = (uid) => user.listFriendships(uid);
export const requestFriend = (uid, targetUid) => user.sendFriendRequest(uid, targetUid);
export const answerFriendRequest = (uid, id, accept) => user.respondToFriendRequest(uid, id, accept);
export const loadFriendProfiles = (uids) => user.getPublicFriendProfiles(uids);
export const loadFriendPicks = (friendUid) => user.listFriendSharedPredictions(friendUid);
export const sharePick = (uid, prediction, enabled) => user.setPredictionShared(uid, prediction, enabled);
export const loadWatchlist = (uid) => user.listWatchlist(uid);
export const saveWatchlistPlayer = (uid, player) => user.addToWatchlist(uid, player);
export const deleteWatchlistPlayer = (uid, playerId) => user.removeFromWatchlist(uid, playerId);
