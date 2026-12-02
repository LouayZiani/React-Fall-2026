import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { HashRouter, NavLink, Link, Route, Routes, useLocation } from 'react-router-dom'
import {
  store, loadRoster, castVote, movePlayer, resetRanking, recordScore, restoreCard, verdicts, validRanking,
} from './store'
import * as cloud from './cloud'
import { fly, makeCourse, LANES, TOTAL } from './game'
import Home from './Home'
import './style.css'

const league = state => state.league

function App() {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const [install, setInstall] = useState(null)
  const [installHelp, setInstallHelp] = useState(false)
  const [offline, setOffline] = useState(!navigator.onLine)
  useEffect(() => {
    dispatch(loadRoster())
    const offerInstall = event => { event.preventDefault(); setInstall(event) }
    const clearInstall = () => { setInstall(null); setInstallHelp(false) }
    const setConnection = () => setOffline(!navigator.onLine)
    window.addEventListener('beforeinstallprompt', offerInstall)
    window.addEventListener('appinstalled', clearInstall)
    window.addEventListener('online', setConnection)
    window.addEventListener('offline', setConnection)
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(console.warn)
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', offerInstall)
      window.removeEventListener('appinstalled', clearInstall)
      window.removeEventListener('online', setConnection)
      window.removeEventListener('offline', setConnection)
    }
  }, [dispatch])

  return <>
    <a className="skip" href="#main" onClick={event => {
      event.preventDefault()
      document.getElementById('main').focus()
    }}>Skip to content</a>
    <header className="frame masthead">
      <Link to="/" className="brand"><span className="beacon" aria-hidden="true"/> FUNLAND<span className="brand-divider">/</span><small>DEER BRAINROT</small></Link>
      <nav aria-label="Main">
        <NavLink to="/" end>The Agenda</NavLink><NavLink to="/rankings">The Passengers</NavLink>
        <NavLink to="/fog">Fog Run</NavLink><NavLink to="/club">Fan Club</NavLink>
      </nav>
    </header>
    {offline && <div className="offline" role="status">Offline · Your guest card is still on this device.</div>}
    <main className="frame" id="main" tabIndex={-1}>
      <Routes>
        <Route index element={<Home/>}/>
        <Route path="rankings" element={<Rankings/>}/>
        <Route path="fog" element={<FogRun/>}/>
        <Route path="club" element={<Club/>}/>
        <Route path="*" element={<><h1>Wrong chimney.</h1><Link to="/">Back to the desk</Link></>}/>
      </Routes>
    </main>
    <footer className="frame footer">
      <span>FUNLAND • DEER BRAINROT <span className="muted">/</span> BUT IT WAS FOGGY.</span>
      <button className="link-button" onClick={async () => {
        if (install) {
          try {
            await install.prompt()
            await install.userChoice
          } catch {
            setInstallHelp(true)
          } finally {
            setInstall(null)
          }
        } else setInstallHelp(!installHelp)
      }}>Install Funland ↗</button>
      {installHelp && <p role="status">Use your browser’s Install or Add to Home Screen option when available.</p>}
    </footer>
  </>
}

function Rankings() {
  const { roster, rosterStatus, ranking } = useSelector(league)
  const dispatch = useDispatch()
  const [open, setOpen] = useState('rudolph')
  return <section className="page">
    <p className="eyebrow">8 passengers. one group project.</p>
    <h1>Who carries<br/>the <em>sleigh?</em></h1>
    <p>Move them up. Humble them. Tap a name for the allegations. Yes, you can put Rudolph last. We have free will here.</p>
    {['idle', 'loading'].includes(rosterStatus) && <p role="status">Pulling the roster out of a snowbank…</p>}
    {rosterStatus === 'failed' && <p role="alert">The roster is snowed in. <button className="link-button" onClick={() => dispatch(loadRoster())}>Retry</button></p>}
    {rosterStatus === 'ready' && <>
      <button className="button" onClick={() => dispatch(resetRanking())}>Restore the agenda</button>
      <ol className="roster">
        {ranking.map((id, index) => {
          const player = roster.find(item => item.id === id)
          return <li key={id} className={id === 'rudolph' ? 'featured' : ''}>
            <div className="player-row">
              <span className="place">{String(index + 1).padStart(2, '0')}</span>
              <button className="player" aria-expanded={open === id} aria-controls={'scout-' + id} onClick={() => setOpen(open === id ? null : id)}>
                <strong>{player.name}</strong><span>{player.role}</span>
              </button>
              <span className="rating" aria-label={player.rating + ' out of 100'}>{player.rating}</span>
              <div className="move">
                <button disabled={!index} aria-label={'Move ' + player.name + ' up'} onClick={() => dispatch(movePlayer({ id, direction: -1 }))}>↑</button>
                <button disabled={index === ranking.length - 1} aria-label={'Move ' + player.name + ' down'} onClick={() => dispatch(movePlayer({ id, direction: 1 }))}>↓</button>
              </div>
            </div>
            <div id={'scout-' + id} hidden={open !== id} className="player-notes">
              <p><b>Strength</b> {player.strength}</p><p><b>Weakness</b> {player.weakness}</p>
            </div>
          </li>
        })}
      </ol>
    </>}
  </section>
}

function FogRun() {
  const dispatch = useDispatch()
  const { best } = useSelector(league)
  const [mode, setMode] = useState('rudolph')
  const [run, setRun] = useState(null)
  const [bestForMode, setBestForMode] = useState({})
  const active = run !== null && run.turn < TOTAL
  function start() {
    setRun({ course: makeCourse(), turn: 0, score: 0, result: null })
  }
  function navigate(lane) {
    if (!active) return
    const next = fly(run.course, run.turn, lane, run.score)
    setRun({ ...run, ...next })
    if (next.turn === TOTAL) {
      dispatch(recordScore(next.score))
      setBestForMode({ ...bestForMode, [mode]: Math.max(bestForMode[mode] || 0, next.score) })
    }
  }
  useEffect(() => {
    if (!active) return
    const onKey = event => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !['1', '2', '3'].includes(event.key)) return
      event.preventDefault()
      navigate(Number(event.key) - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return <section className="page">
    <p className="eyebrow">the christmas carry challenge</p>
    <h1>Are you HIM<br/>in the <em>fog?</em></h1>
    <p>Pick a lane at each checkpoint. Rudolph’s nose reveals the safe lane. Dasher gets Santa yelling “unclear” over the radio.</p>
    <div className="flight">
      <div className="flight-bar"><span>CHECKPOINT {active ? run.turn + 1 : run ? TOTAL : '—'}/{TOTAL}</span><span>PERSONAL BEST {best}/{TOTAL}</span></div>
      <fieldset disabled={active}>
        <legend>Choose a lead reindeer</legend>
        {['rudolph', 'dasher'].map(id => <label key={id}><input type="radio" name="pilot" value={id} checked={mode === id} onChange={() => setMode(id)}/> {id === 'rudolph' ? 'Rudolph · Headlight' : 'Dasher · No headlight'}</label>)}
      </fieldset>
      {active ? <div className="lanes">
        {LANES.map((lane, index) => {
          const lit = mode === 'rudolph'
          const clear = run.course[run.turn][index] === 'Clear'
          return <button className={lit && clear ? 'clear' : ''} key={lane} onClick={() => navigate(index)}>
            <span>0{index + 1}</span><strong>{lane}</strong>
            <small>{lit ? run.course[run.turn][index] : 'Visibility zero'}</small>
          </button>
        })}
      </div> : <button className="button solid" onClick={start}>{run ? 'Run it back ↻' : 'Take off ↗'}</button>}
      <p role="status">{active ? (run.result ? (run.result === 'Clear' ? 'Clear skies. Sleigh intact.' : run.result + '! Santa is taking notes.') : 'Pick a lane or press 1, 2, or 3.') : run ? 'Flight complete. ' + run.score + '/' + TOTAL + ' checkpoints cleared.' : 'Twelve checkpoints. Zero insurance coverage.'}</p>
      {Object.keys(bestForMode).length > 0 && <p className="flight-comparison">Session best · Rudolph {bestForMode.rudolph ?? '—'} · Dasher {bestForMode.dasher ?? '—'}</p>}
    </div>
  </section>
}

const errors = {
  'auth/email-already-in-use': 'That email already has a fan card. Sign in instead.',
  'auth/invalid-credential': 'The email or password is incorrect.',
  'auth/weak-password': 'Choose a password with at least six characters.',
  'auth/network-request-failed': 'We lost contact with the North Pole. Check your connection and retry.',
  'auth/too-many-requests': 'Too many attempts. Give the desk a moment and try again.',
  'auth/operation-not-allowed': 'Enable Email/Password sign-in in Firebase Authentication.',
  'permission-denied': 'The fan card is locked. Check the Firestore rules for this project.',
}

function Club() {
  const dispatch = useDispatch()
  const { vote, ranking, best } = useSelector(league)
  const [user, setUser] = useState(undefined)
  const [mode, setMode] = useState('login')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => cloud.watchUser(setUser), [])
  async function run(action) {
    setBusy(true)
    setNotice('')
    try { setNotice(await action() || '') }
    catch (error) { setNotice(errors[error.code] || 'The desk couldn’t complete that request. Please retry.') }
    finally { setBusy(false) }
  }
  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const email = fields.get('email').trim()
    const password = fields.get('password')
    run(async () => {
      if (mode === 'reset') {
        await cloud.resetPassword(email)
        return 'If that address has an account, a reset email is on its way.'
      }
      await (mode === 'login' ? cloud.login : cloud.register)(email, password)
      return 'Welcome to the fan club.'
    })
  }
  async function restore() {
    const card = await cloud.getCard(user.uid)
    if (!card) return 'There’s no cloud card yet. Save this device’s card to create one.'
    if ((card.vote !== null && !verdicts.includes(card.vote)) || !validRanking(card.ranking) ||
      !Number.isInteger(card.best) || card.best < 0 || card.best > TOTAL) return 'The saved card has an invalid format.'
    dispatch(restoreCard(card))
    return 'Cloud card loaded onto this device.'
  }
  return <section className="page">
    <p className="eyebrow">FAN CLUB</p>
    <h1>Your <em>fan card.</em></h1>
    <div className="club-grid">
      <article className="fan-card">
        <h2>{user ? 'Club member' : 'Unlicensed glazer'}</h2>
        <dl><dt>Verdict</dt><dd>{vote === 'goat' ? 'Undisputed GOAT' : vote === 'merchant' ? 'Fog merchant' : 'Ballot pending'}</dd>
          <dt>First pick</dt><dd>{ranking[0]}</dd><dt>Flight record</dt><dd>{best}/{TOTAL}</dd></dl>
      </article>
      <div className="auth-panel">
        {!cloud.ready ? <><h2>Guest mode</h2><p>Your ballot, ranking, and best run are saved in this browser. Cloud accounts are coming once the clubhouse opens.</p></> :
          user === undefined ? <p role="status">Checking the clubhouse door…</p> :
          user ? <>
            <h2>Cloud locker</h2><p>{user.email}</p>
            <p>Saving replaces your cloud copy. Loading replaces this device’s card.</p>
            <div className="choices">
              <button className="button solid" disabled={busy} onClick={() => run(async () => { await cloud.saveCard(user.uid, { vote, ranking, best }); return 'Fan card saved.' })}>Save this card</button>
              <button className="button" disabled={busy} onClick={() => run(restore)}>Load cloud card</button>
              <button className="link-button" disabled={busy} onClick={() => run(() => cloud.logout())}>Sign out</button>
            </div>
          </> : <>
            <h2>{mode === 'register' ? 'Join the club' : mode === 'reset' ? 'Reset password' : 'Sign in'}</h2>
            <form onSubmit={submit}>
              <label>Email<input name="email" type="email" required maxLength="254" autoComplete="email"/></label>
              {mode !== 'reset' && <label>Password<input key={mode} name="password" type="password" required minLength={mode === 'register' ? 6 : 1} autoComplete={mode === 'register' ? 'new-password' : 'current-password'}/></label>}
              <button className="button solid" disabled={busy}>{mode === 'register' ? 'Create account' : mode === 'reset' ? 'Email reset link' : 'Sign in'}</button>
            </form>
            <div className="choices">
              {mode !== 'login' && <button className="link-button" disabled={busy} onClick={() => { setMode('login'); setNotice('') }}>Sign in</button>}
              {mode === 'login' && <><button className="link-button" disabled={busy} onClick={() => { setMode('register'); setNotice('') }}>Create account</button><button className="link-button" disabled={busy} onClick={() => { setMode('reset'); setNotice('') }}>Forgot password?</button></>}
            </div>
          </>}
        <p role="status">{busy ? 'Contacting the North Pole…' : notice}</p>
      </div>
    </div>
  </section>
}

createRoot(document.getElementById('root')).render(
  <Provider store={store}><HashRouter><App/></HashRouter></Provider>,
)
