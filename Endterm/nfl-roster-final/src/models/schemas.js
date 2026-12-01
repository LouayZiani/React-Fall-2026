/**
 * Data models used by the service modules.
 * The same shapes are documented in the README ("API documentation").
 */

/**
 * @typedef {Object} Player                       (primary entity, simulated REST API: src/api/playersApi.js)
 * @property {number} id
 * @property {string} name
 * @property {string} team                        full team name, e.g. "Kansas City Chiefs"
 * @property {string} position                    QB | RB | WR | TE | OL | DL | LB | DB | K | P
 * @property {number} number                      jersey number
 * @property {number} age
 * @property {string} college
 * @property {number} yearsPro
 * @property {number} height                      inches
 * @property {number} weight                      pounds
 * @property {string} [headshot]                  image URL
 */

/**
 * @typedef {Object} NflTeam                      (ESPN public site API: GET /teams)
 * @property {string} id                          ESPN team id
 * @property {string} abbr
 * @property {string} name
 * @property {string} shortName
 * @property {string|null} color                  primary hex colour
 * @property {string} logo                        logo URL
 * @property {string} conference                  AFC | NFC
 * @property {string} division
 */

/**
 * @typedef {Object} NflGame                      (ESPN public site API: GET /teams/{id}/schedule and GET /scoreboard)
 * @property {string} id
 * @property {string} date                        ISO kickoff time
 * @property {number|null} week
 * @property {string|null} venue
 * @property {'pre'|'in'|'post'} state
 * @property {boolean} completed
 * @property {NflTeam & {score:number|null, winner:boolean}} home
 * @property {NflTeam & {score:number|null, winner:boolean}} away
 */

/**
 * @typedef {Object} UserProfile                  (Firestore: users/{uid})
 * @property {string} uid
 * @property {string} email
 * @property {string|null} favoriteTeamId         ESPN team id
 * @property {number} bankroll                    virtual coins
 * @property {number|null} createdAt              ms since epoch
 */

/**
 * @typedef {Object} ScoutingReport               (secondary entity, Firestore: users/{uid}/reports/{reportId})
 * @property {string} id
 * @property {string} title
 * @property {number} playerId                    -> Player.id
 * @property {string} playerName                  snapshot, so the card renders without another request
 * @property {string} playerTeam
 * @property {string} playerPosition
 * @property {number} grade                       4.00 - 8.00 (NFL.com-style prospect grade)
 * @property {string} overview
 * @property {string[]} strengths
 * @property {string[]} weaknesses
 * @property {string} bottomLine
 * @property {string} comparison                  optional "NFL comparison"
 * @property {string|null} imageData              resized JPEG data URL (optional)
 * @property {number} createdAt
 * @property {number} updatedAt
 */

/**
 * @typedef {Object} Prediction                   (third resource, Firestore: users/{uid}/predictions/{gameId})
 * @property {string} id                          = ESPN game id (one prediction per game)
 * @property {string} gameId
 * @property {string} kickoff                     ISO date
 * @property {{id:string,abbr:string,name:string,logo:string}} home
 * @property {{id:string,abbr:string,name:string,logo:string}} away
 * @property {'home'|'away'} pickSide
 * @property {number} stake                       coins, deducted when the prediction is placed
 * @property {number|null} keyPlayerId            -> Player.id (optional "player to watch")
 * @property {string|null} keyPlayerName
 * @property {string} note
 * @property {'pending'|'won'|'lost'|'push'} status
 * @property {number} payout                      coins credited when settled
 * @property {{home:number,away:number}|null} finalScore
 */

export const GRADE_MIN = 4;
export const GRADE_MAX = 8;
export const STARTING_COINS = 1000;
export const MIN_STAKE = 10;
export const PAYOUT_MULTIPLIER = 1.9; // win: stake x 1.9 back. loss: 0. tie: stake back.


/** @typedef {{uid:string, friendCode:string, displayName:string}} PublicFriendProfile
 * @typedef {{id:string, participants:string[], requesterUid:string, recipientUid:string, status:'pending'|'accepted'|'declined', createdAt:number, updatedAt:number}} Friendship
 * @typedef {{id:string, gameId:string, kickoff:string, home:Object, away:Object, pickSide:'home'|'away', status:'pending'|'won'|'lost'|'push', finalScore:Object|null, createdAt:number, settledAt:number|null}} SharedPrediction
 * @typedef {{id:string, playerId:string, playerName:string, playerTeam:string, playerPosition:string, jerseyNumber:number, addedAt:number, note:string}} WatchlistEntry
 */
