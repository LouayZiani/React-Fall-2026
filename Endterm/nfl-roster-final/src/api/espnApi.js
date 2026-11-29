// ESPN public site API (no key needed). Docs we rely on:
//   GET /teams                         -> all 32 teams with logos and colours
//   GET /teams/{id}/schedule?season=   -> every game of one team
//   GET /scoreboard?dates=YYYYMMDD-YYYYMMDD -> all games in a date range (also used for final scores)
// The service worker caches these requests network-first, so the last response is still available offline.
import { ApiError } from './apiError';
import { NFL_TEAMS, teamById, logoUrl } from '../data/nflTeams';
import { currentSeasonYear } from '../utils/format';

const SITE = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl';

async function getJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new ApiError('Could not reach ESPN. Check your connection.', null);
  }
  if (response.status === 503) throw new ApiError('ESPN data is not saved for offline use yet.', 503);
  if (!response.ok) throw new ApiError(`ESPN request failed (${response.status}).`, response.status);
  return response.json();
}

const asNumber = (value) => {
  if (value == null) return null;
  const raw = typeof value === 'object' ? value.value ?? value.displayValue : value;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

function pickLogo(team) {
  if (team?.logo) return team.logo;
  const logos = team?.logos ?? [];
  const preferred = logos.find((l) => (l.rel ?? []).includes('default')) ?? logos[0];
  return preferred?.href || logoUrl(team?.abbreviation);
}

export function normalizeTeam(raw = {}) {
  const info = teamById(raw.id);
  return {
    id: String(raw.id ?? info?.espnId ?? ''),
    abbr: raw.abbreviation || info?.abbr || '',
    name: raw.displayName || info?.name || '',
    shortName: raw.shortDisplayName || raw.name || '',
    color: raw.color ? `#${raw.color}` : null,
    altColor: raw.alternateColor ? `#${raw.alternateColor}` : null,
    logo: pickLogo({ ...raw, abbreviation: raw.abbreviation || info?.abbr }),
    conference: info?.conference ?? '',
    division: info?.division ?? '',
  };
}

// The same list built from our static table. Used when ESPN cannot be reached.
export const fallbackTeams = () =>
  NFL_TEAMS.map((t) => ({
    id: t.espnId, abbr: t.abbr, name: t.name, shortName: t.name.split(' ').slice(-1)[0],
    color: null, altColor: null, logo: logoUrl(t.abbr), conference: t.conference, division: t.division,
  }));

export async function getNflTeams() {
  const data = await getJson(`${SITE}/teams`);
  const list = data?.sports?.[0]?.leagues?.[0]?.teams ?? [];
  const teams = list.map((entry) => normalizeTeam(entry.team ?? entry)).filter((t) => t.id && t.name);
  if (teams.length === 0) throw new ApiError('ESPN returned no teams.', 502);
  return teams.sort((a, b) => a.name.localeCompare(b.name));
}

function normalizeCompetitor(c) {
  return {
    ...normalizeTeam(c.team ?? {}),
    score: asNumber(c.score),
    winner: c.winner === true,
    record: c.records?.[0]?.summary ?? null,
  };
}

export function normalizeEvent(ev) {
  const comp = ev?.competitions?.[0];
  const home = comp?.competitors?.find((c) => c.homeAway === 'home');
  const away = comp?.competitors?.find((c) => c.homeAway === 'away');
  if (!comp || !home || !away) return null;

  const statusType = comp.status?.type ?? ev.status?.type ?? {};
  const channels = (comp.broadcasts ?? []).flatMap((b) => b.names ?? []);
  const place = [comp.venue?.address?.city, comp.venue?.address?.state].filter(Boolean).join(', ');

  return {
    id: String(ev.id),
    date: comp.date ?? ev.date,
    name: ev.name ?? '',
    week: ev.week?.number ?? null,
    seasonType: ev.seasonType?.name ?? null,
    venue: comp.venue?.fullName ?? null,
    place: place || null,
    broadcast: channels.length ? [...new Set(channels)].join(', ') : null,
    state: statusType.state ?? 'pre', // pre | in | post
    completed: Boolean(statusType.completed),
    detail: statusType.shortDetail ?? statusType.detail ?? '',
    home: normalizeCompetitor(home),
    away: normalizeCompetitor(away),
  };
}

const byDate = (a, b) => Date.parse(a.date) - Date.parse(b.date);

async function getScheduleOnce(teamId, season, seasonType) {
  const data = await getJson(`${SITE}/teams/${teamId}/schedule?season=${season}&seasontype=${seasonType}`);
  return (data?.events ?? []).map(normalizeEvent).filter(Boolean);
}

// Regular season first. If it has nothing left to play, also look at the playoffs.
export async function getTeamGames(teamId) {
  const season = currentSeasonYear();
  const regular = await getScheduleOnce(teamId, season, 2);
  const hasUpcoming = regular.some((g) => g.state !== 'post');
  if (hasUpcoming) return regular.sort(byDate);

  try {
    const playoffs = await getScheduleOnce(teamId, season, 3);
    return [...regular, ...playoffs].sort(byDate);
  } catch {
    return regular.sort(byDate);
  }
}

const ymd = (date) => date.toISOString().slice(0, 10).replace(/-/g, '');

async function getScoreboard(from, to) {
  const data = await getJson(`${SITE}/scoreboard?limit=100&dates=${ymd(from)}-${ymd(to)}`);
  return (data?.events ?? []).map(normalizeEvent).filter(Boolean).sort(byDate);
}

// All games of the next `days` days, league wide. Used by the predictions page.
export async function getUpcomingGames(days = 14) {
  const now = new Date();
  const games = await getScoreboard(new Date(now.getTime() - 86400000), new Date(now.getTime() + days * 86400000));
  return games.filter((g) => g.state === 'pre' && Date.parse(g.date) > Date.now());
}

// Looks a single game up again (final score). ESPN buckets days in US time, so we search +-1 day.
export async function getGameResult(gameId, kickoffIso) {
  const kickoff = new Date(kickoffIso);
  const games = await getScoreboard(new Date(kickoff.getTime() - 86400000), new Date(kickoff.getTime() + 86400000));
  return games.find((g) => g.id === String(gameId)) ?? null;
}
