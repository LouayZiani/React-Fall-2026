import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const verdicts = ['goat', 'merchant']
export const rosterIds = ['rudolph', 'dasher', 'dancer', 'prancer', 'vixen', 'comet', 'cupid', 'donner', 'blitzen']

export function validRanking(ids) {
  return Array.isArray(ids) && ids.length === rosterIds.length &&
    new Set(ids).size === rosterIds.length && ids.every(id => rosterIds.includes(id))
}

function readGuest() {
  try {
    return JSON.parse(localStorage.getItem('funland.guest')) || {}
  } catch {
    return {}
  }
}

export const loadRoster = createAsyncThunk('roster/load', async (_, { signal }) => {
  const response = await fetch(import.meta.env.BASE_URL + 'roster.json', { signal })
  if (!response.ok) throw new Error('The scouting report is snowed in.')
  const roster = await response.json()
  if (!validRanking(roster.map(player => player.id))) throw new Error('The scouting report arrived incomplete.')
  return roster
}, {
  condition: (_, { getState }) => getState().league.rosterStatus !== 'loading',
})

const guest = readGuest()
const league = createSlice({
  name: 'league',
  initialState: {
    roster: [],
    rosterStatus: 'idle',
    vote: verdicts.includes(guest.vote) ? guest.vote : null,
    ranking: validRanking(guest.ranking) ? guest.ranking : rosterIds,
    best: Number.isInteger(guest.best) && guest.best >= 0 && guest.best <= 12 ? guest.best : 0,
  },
  reducers: {
    castVote(state, action) { state.vote = action.payload },
    movePlayer(state, { payload: { id, direction } }) {
      const from = state.ranking.indexOf(id)
      const to = from + direction
      if (from < 0 || Math.abs(direction) !== 1 || to < 0 || to >= state.ranking.length) return
      state.ranking[from] = state.ranking[to]
      state.ranking[to] = id
    },
    restoreCard(state, { payload }) {
      state.vote = payload.vote
      state.ranking = payload.ranking
      state.best = payload.best
    },
    resetRanking(state) { state.ranking = rosterIds },
    recordScore(state, action) { state.best = Math.max(state.best, action.payload) },
  },
  extraReducers: builder => builder
    .addCase(loadRoster.pending, state => { state.rosterStatus = 'loading' })
    .addCase(loadRoster.fulfilled, (state, action) => {
      state.roster = action.payload
      state.rosterStatus = 'ready'
    })
    .addCase(loadRoster.rejected, state => { state.rosterStatus = 'failed' }),
})

export const { castVote, movePlayer, resetRanking, recordScore, restoreCard } = league.actions
export const store = configureStore({ reducer: { league: league.reducer } })
let lastSaved
store.subscribe(() => {
  const { vote, ranking, best } = store.getState().league
  const saved = JSON.stringify({ vote, ranking, best })
  if (saved === lastSaved) return
  try {
    localStorage.setItem('funland.guest', saved)
    lastSaved = saved
  } catch {
    // The current session still works with storage disabled.
  }
})
