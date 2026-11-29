// Static NFL team table.
// Used for: the conference filter, the team picker fallback, and logo URLs when the ESPN API is unreachable.
// `espnId` is the team id used by ESPN's public site API (/teams/{id}/schedule).
export const NFL_TEAMS = [
  { espnId: '22', abbr: 'ARI', name: 'Arizona Cardinals', conference: 'NFC', division: 'West' },
  { espnId: '1', abbr: 'ATL', name: 'Atlanta Falcons', conference: 'NFC', division: 'South' },
  { espnId: '33', abbr: 'BAL', name: 'Baltimore Ravens', conference: 'AFC', division: 'North' },
  { espnId: '2', abbr: 'BUF', name: 'Buffalo Bills', conference: 'AFC', division: 'East' },
  { espnId: '29', abbr: 'CAR', name: 'Carolina Panthers', conference: 'NFC', division: 'South' },
  { espnId: '3', abbr: 'CHI', name: 'Chicago Bears', conference: 'NFC', division: 'North' },
  { espnId: '4', abbr: 'CIN', name: 'Cincinnati Bengals', conference: 'AFC', division: 'North' },
  { espnId: '5', abbr: 'CLE', name: 'Cleveland Browns', conference: 'AFC', division: 'North' },
  { espnId: '6', abbr: 'DAL', name: 'Dallas Cowboys', conference: 'NFC', division: 'East' },
  { espnId: '7', abbr: 'DEN', name: 'Denver Broncos', conference: 'AFC', division: 'West' },
  { espnId: '8', abbr: 'DET', name: 'Detroit Lions', conference: 'NFC', division: 'North' },
  { espnId: '9', abbr: 'GB', name: 'Green Bay Packers', conference: 'NFC', division: 'North' },
  { espnId: '34', abbr: 'HOU', name: 'Houston Texans', conference: 'AFC', division: 'South' },
  { espnId: '11', abbr: 'IND', name: 'Indianapolis Colts', conference: 'AFC', division: 'South' },
  { espnId: '30', abbr: 'JAX', name: 'Jacksonville Jaguars', conference: 'AFC', division: 'South' },
  { espnId: '12', abbr: 'KC', name: 'Kansas City Chiefs', conference: 'AFC', division: 'West' },
  { espnId: '13', abbr: 'LV', name: 'Las Vegas Raiders', conference: 'AFC', division: 'West' },
  { espnId: '24', abbr: 'LAC', name: 'Los Angeles Chargers', conference: 'AFC', division: 'West' },
  { espnId: '14', abbr: 'LAR', name: 'Los Angeles Rams', conference: 'NFC', division: 'West' },
  { espnId: '15', abbr: 'MIA', name: 'Miami Dolphins', conference: 'AFC', division: 'East' },
  { espnId: '16', abbr: 'MIN', name: 'Minnesota Vikings', conference: 'NFC', division: 'North' },
  { espnId: '17', abbr: 'NE', name: 'New England Patriots', conference: 'AFC', division: 'East' },
  { espnId: '18', abbr: 'NO', name: 'New Orleans Saints', conference: 'NFC', division: 'South' },
  { espnId: '19', abbr: 'NYG', name: 'New York Giants', conference: 'NFC', division: 'East' },
  { espnId: '20', abbr: 'NYJ', name: 'New York Jets', conference: 'AFC', division: 'East' },
  { espnId: '21', abbr: 'PHI', name: 'Philadelphia Eagles', conference: 'NFC', division: 'East' },
  { espnId: '23', abbr: 'PIT', name: 'Pittsburgh Steelers', conference: 'AFC', division: 'North' },
  { espnId: '25', abbr: 'SF', name: 'San Francisco 49ers', conference: 'NFC', division: 'West' },
  { espnId: '26', abbr: 'SEA', name: 'Seattle Seahawks', conference: 'NFC', division: 'West' },
  { espnId: '27', abbr: 'TB', name: 'Tampa Bay Buccaneers', conference: 'NFC', division: 'South' },
  { espnId: '10', abbr: 'TEN', name: 'Tennessee Titans', conference: 'AFC', division: 'South' },
  { espnId: '28', abbr: 'WSH', name: 'Washington Commanders', conference: 'NFC', division: 'East' },
];

const byName = new Map(NFL_TEAMS.map((t) => [t.name, t]));
const byId = new Map(NFL_TEAMS.map((t) => [t.espnId, t]));

export const teamByName = (name) => byName.get(name) ?? null;
export const teamById = (id) => byId.get(String(id)) ?? null;
export const conferenceOf = (teamName) => byName.get(teamName)?.conference ?? '';

// ESPN's image CDN. Same host the API returns its logo URLs from.
export const logoUrl = (abbr) =>
  abbr ? `https://a.espncdn.com/i/teamlogos/nfl/500/${String(abbr).toLowerCase()}.png` : '';
