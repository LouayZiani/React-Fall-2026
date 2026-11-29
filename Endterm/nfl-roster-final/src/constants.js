export const TEAMS = [
  "Arizona Cardinals",
  "Atlanta Falcons",
  "Baltimore Ravens",
  "Buffalo Bills",
  "Carolina Panthers",
  "Chicago Bears",
  "Cincinnati Bengals",
  "Cleveland Browns",
  "Dallas Cowboys",
  "Denver Broncos",
  "Detroit Lions",
  "Green Bay Packers",
  "Houston Texans",
  "Indianapolis Colts",
  "Jacksonville Jaguars",
  "Kansas City Chiefs",
  "Las Vegas Raiders",
  "Los Angeles Chargers",
  "Los Angeles Rams",
  "Miami Dolphins",
  "Minnesota Vikings",
  "New England Patriots",
  "New Orleans Saints",
  "New York Giants",
  "New York Jets",
  "Philadelphia Eagles",
  "Pittsburgh Steelers",
  "San Francisco 49ers",
  "Seattle Seahawks",
  "Tampa Bay Buccaneers",
  "Tennessee Titans",
  "Washington Commanders",
];

export const POSITIONS = [
  "QB",
  "RB",
  "WR",
  "TE",
  "OL",
  "DL",
  "LB",
  "DB",
  "K",
  "P",
];

export const SORT_OPTIONS = [
  { value: "name", label: "Name, A to Z" },
  { value: "age", label: "Age, youngest first" },
  { value: "experience", label: "Experience, most years first" },
  { value: "number", label: "Jersey number, low to high" },
  { value: "weight", label: "Weight, heaviest first" },
];

export const DEFAULT_SORT = "name";
export const PAGE_SIZE = 12;
export const CHIEFS = "Kansas City Chiefs";

export const teamSlug = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const CONFERENCES = ["AFC", "NFC"];

// value is what goes into the URL (?experience=5-9). min/max are inclusive.
export const EXPERIENCE_FILTERS = [
  { value: "0-1", label: "Rookie or 2nd year (0-1)", min: 0, max: 1 },
  { value: "2-4", label: "Developing (2-4 years)", min: 2, max: 4 },
  { value: "5-9", label: "Established (5-9 years)", min: 5, max: 9 },
  { value: "10+", label: "Veteran (10+ years)", min: 10, max: Infinity },
];

export const AGE_FILTERS = [
  { value: "21-24", label: "21 to 24", min: 21, max: 24 },
  { value: "25-28", label: "25 to 28", min: 25, max: 28 },
  { value: "29-32", label: "29 to 32", min: 29, max: 32 },
  { value: "33+", label: "33 and older", min: 33, max: Infinity },
];

export const PAGE_SIZES = [12, 24, 48];
