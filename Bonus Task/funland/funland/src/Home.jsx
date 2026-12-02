import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { castVote } from './store'

const objections = [
  ['He’s nothing without the fog.', 'BUT. IT. WAS. FOGGY.'],
  ['He only turns up once a year.', 'SO DOES CHRISTMAS. PERFECT ATTENDANCE.'],
  ['All he does is have a red nose.', 'AND ALL THE OTHERS DID WAS FOLLOW IT.'],
  ['Put him in clear weather and see.', 'PUT A LIFEGUARD IN A DESERT AND SEE.'],
  ['Santa’s system made him.', 'THE SYSTEM WAS LOST UNTIL HE TURNED UP.'],
]

export function Reindeer({ power = 80, onBoop, boops = 0 }) {
  return <div className="portrait" style={{ '--nose-scale': 0.65 + power / 180, '--nose-glow': `${power / 12}rem` }}>
    <span className="antler left"/><span className="antler right"/>
    <span className="ear left"/><span className="ear right"/>
    <span className="face"><i/><i/></span>
    <button className="nose" onClick={onBoop} aria-label="Boop Rudolph’s nose" title="Boop the snoot"/>
    {boops > 0 && <span key={boops} className="boop-pop" aria-hidden="true">{['+100 aura', 'HONK.', 'nose diff.', 'he’s HIM'][boops % 4]}</span>}
  </div>
}

function Meter({ name, value, color }) {
  return <div className="meter">
    <div><span>{name}</span><strong>{value}%</strong></div>
    <div role="meter" aria-label={name} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="meter-track">
      <span style={{ width: `${value}%`, background: color }}/>
    </div>
  </div>
}

function FogLab() {
  const [fog, setFog] = useState(80)
  const [power, setPower] = useState(90)
  const [haters, setHaters] = useState(75)
  const [benched, setBenched] = useState(false)
  const [boops, setBoops] = useState(0)
  const [weakness, setWeakness] = useState(false)
  const teammateVision = 100 - fog
  const rudolphVision = Math.min(100, teammateVision + Math.round(fog * power / 100))
  const teamVision = benched ? teammateVision : rudolphVision
  const carry = rudolphVision - teammateVision
  const headline = benched ? (fog > 60 ? 'SANTA HAS LEFT THE CHAT.' : 'Okay, they can see. For now.') :
    fog === 0 ? 'Clear skies. The allegations begin.' :
      carry > 55 ? 'THIS IS A GENERATIONAL CARRY.' :
        power < 20 ? 'bro forgot to charge his nose 💀' : 'Let him glow.'
  return <section className="lab section-block" id="fog-lab" aria-labelledby="lab-title">
    <div className="section-heading"><div><p className="eyebrow">mess with the weather</p><h2 id="lab-title">The fog merchant lab.</h2></div><span className="scribble">drag these ↓</span></div>
    <div className="lab-layout">
      <div className="lab-controls">
        <label htmlFor="fog">🌫️ Fog level <output htmlFor="fog">{fog}%</output></label>
        <input id="fog" type="range" min="0" max="100" value={fog} onChange={event => setFog(Number(event.target.value))}/>
        <div className="range-ends"><span>beach episode</span><span>Silent Hill</span></div>
        <label htmlFor="power">🔴 Big aah nose power <output htmlFor="power">{power}%</output></label>
        <input id="power" type="range" min="0" max="100" value={power} onChange={event => setPower(Number(event.target.value))}/>
        <div className="range-ends"><span>low battery</span><span>THE SUN</span></div>
        <label htmlFor="haters">🗣️ Hater volume <output htmlFor="haters">{haters}%</output></label>
        <input id="haters" type="range" min="0" max="100" value={haters} onChange={event => setHaters(Number(event.target.value))}/>
        <p className="hater-caption">Changes the yapping. His eyesight remains unbothered.</p>
        <button className="button bench" aria-pressed={benched} onClick={() => setBenched(!benched)}>{benched ? 'Bring my GOAT back 😭' : 'Bench Rudolph. See what happens.'}</button>
        <button className="link-button" onClick={() => { setFog(80); setPower(90); setHaters(75); setBenched(false) }}>Reset to Christmas Eve</button>
      </div>
      <div className="lab-results">
        <div className="weather-scene" style={{ '--fog-opacity': fog / 115 }}>
          <span className="scene-label">LIVE FROM THE NORTH POLE</span>
          <div className="mountains" aria-hidden="true">▲ ▲ ▲ ▲</div>
          <div className="background-team" aria-hidden="true">🦌 🦌 🦌 🦌</div>
          <div className="fog-layer" aria-hidden="true"/>
          {benched ? <div className="bench-message">🛷<strong>{fog > 60 ? 'recalculating…' : 'we can do this… right?'}</strong></div> :
            <Reindeer power={power} onBoop={() => setBoops(boops + 1)} boops={boops}/>}
          {haters > 0 && <span className="hater-bubble" style={{ fontSize: `${0.7 + haters / 180}rem` }}>{haters < 35 ? 'overrated tbh' : haters < 70 ? 'FOG MERCHANT' : 'ZERO CLEAR-SKY LEGACY 💀'}</span>}
          <span className="scene-bottom">{benched ? 'the group project without the one who works' : `tap his nose. ${boops ? `${boops} boops. very scientific.` : 'he’s chill.'}`}</span>
        </div>
        <h3 className="lab-headline" aria-live="polite">{headline}</h3>
        <Meter name="Other reindeer’s visibility" value={teammateVision} color="#aaa0d4"/>
        <Meter name="Sleigh visibility with your lineup" value={teamVision} color="#baff38"/>
        <p className="lab-explainer">{fog === 0 ? 'At 0% fog, everyone can see. Now turn it up. You are about to discover the entire meme.' : benched ? `You benched the headlight. The sleigh can see ${teamVision}% of the route. Bold management.` : `His nose adds ${carry} visibility points. The other eight contribute emotional support.`}</p>
        <p className="fine-print">Made-up game stats. This is a reindeer agenda simulator.</p>
      </div>
    </div>
    <div className="weakness-row"><span><b>Strengths</b> • nose • clutch gene • aura</span><button className="button" onClick={() => setWeakness(!weakness)} aria-expanded={weakness}>Scan for weaknesses 🔍</button>{weakness && <p role="status">404. Weakness not found. Even the loading screen is glazing him.</p>}</div>
  </section>
}

function Lore() {
  const [step, setStep] = useState(0)
  const scenes = [
    { emoji: '🦌 🫵 🔴', title: 'First, they clown his nose.', text: 'Rudolph has a glowing red nose. The other reindeer laugh at him and leave him out. Actual hater behaviour.', quote: '“bro has a notification light for a face”' },
    { emoji: '🌫️ 🛷 🌫️', title: 'Then Christmas gets fogged.', text: 'Santa needs to deliver presents, but nobody can see. Suddenly the guy they were roasting has the one thing the team needs.', quote: '“anyone got a flashlight?”' },
    { emoji: '🔴 🦌 🏆', title: 'Guess who leads the sleigh.', text: 'Rudolph lights the way and saves the trip. The meme treats it like a legendary sports performance. GOAT means greatest of all time.', quote: '“they bullied the GPS 😭”' },
    { emoji: '🗣️ 🌫️ 🐐', title: 'Enter the fog merchant allegations.', text: 'A “fog merchant” only looks elite because the weather suits him. Haters say he’d be ordinary if it wasn’t foggy. Fans point out that it WAS foggy, and he delivered when it mattered. That’s the whole joke.', quote: '“if it wasn’t foggy—” BUT IT WAS.' },
  ]
  return <section className="lore section-block" aria-labelledby="lore-title">
    <div className="section-heading"><div><p className="eyebrow">new here? get the lore</p><h2 id="lore-title">Why are we arguing<br/>about a deer?</h2></div><span className="sticker">30-second<br/>brainrot degree</span></div>
    <div className="lore-tabs" role="tablist" aria-label="The Rudolph meme explained">
      {scenes.map((scene, index) => <button role="tab" id={`lore-tab-${index}`} aria-controls="lore-panel" aria-selected={step === index} tabIndex={step === index ? 0 : -1} key={scene.title} onClick={() => setStep(index)} onKeyDown={event => {
        let next
        if (event.key === 'ArrowRight') next = (index + 1) % scenes.length
        if (event.key === 'ArrowLeft') next = (index + scenes.length - 1) % scenes.length
        if (event.key === 'Home') next = 0
        if (event.key === 'End') next = scenes.length - 1
        if (next === undefined) return
        event.preventDefault()
        setStep(next)
        document.getElementById(`lore-tab-${next}`).focus()
      }}>{['The bullying', 'The fog', 'The carry', 'The meme'][index]}</button>)}
    </div>
    <div className="lore-panel" role="tabpanel" id="lore-panel" aria-labelledby={`lore-tab-${step}`}>
      <div className="lore-emoji" aria-hidden="true">{scenes[step].emoji}</div>
      <div><h3>{scenes[step].title}</h3><p>{scenes[step].text}</p><blockquote>{scenes[step].quote}</blockquote></div>
    </div>
    <button className="button" onClick={() => setStep((step + 1) % scenes.length)}>{step === 3 ? 'Run the lore back' : 'Okay, then what?'}</button>
  </section>
}

function HaterCourt() {
  const [objection, setObjection] = useState(0)
  const [answered, setAnswered] = useState(false)
  return <section className="court section-block">
    <p className="eyebrow">the comment section simulator</p><h2>Objection. He’s a fraud.</h2>
    <div className="court-message"><span>🗣️ professional hater</span><p>“{objections[objection][0]}”</p></div>
    {answered && <div className="rebuttal" role="status">{objections[objection][1]}<small>+1 argument won in the shower</small></div>}
    <div className="choices"><button className="button solid" disabled={answered} onClick={() => setAnswered(true)}>Deploy the agenda 🐐</button><button className="button" onClick={() => { setObjection((objection + 1) % objections.length); setAnswered(false) }}>Next terrible take</button></div>
  </section>
}

export default function Home() {
  const vote = useSelector(state => state.league.vote)
  const dispatch = useDispatch()
  const [clapback, setClapback] = useState(false)
  return <>
    <section className="meme-hero">
      <div className="hero-copy"><p className="eyebrow">the most unnecessary debate on the internet</p>
        <h1>FOG MERCHANT?<br/><span>STILL THE GOAT.</span></h1>
        <p>“Rudolph would be nothing if it wasn’t foggy.”</p>
        <button className={`big-clapback ${clapback ? 'fired' : ''}`} onClick={() => setClapback(!clapback)} aria-pressed={clapback}>{clapback ? 'BUT IT WAS. 🗣️' : 'BUT IT WAS.'}</button>
        <p className="hero-aside" role="status">{clapback ? 'IT WAS FOGGY. HE SHOWED UP. THE GIFTS ARRIVED. REST.' : 'press it. you know you want to.'}</p>
        <a className="button solid" href="#fog-lab" onClick={event => { event.preventDefault(); document.getElementById('fog-lab').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }}>Control the fog 🌫️</a>
      </div>
      <div className="hero-meme"><span className="meme-top">THEY CALLED HIM A FRAUD</span><div className="hero-deer" aria-hidden="true">🦌<span>🔴</span></div><span className="goat-seal">certified<br/>weather abuser</span><strong className="meme-bottom">THEN ASKED HIM<br/>FOR DIRECTIONS</strong><span className="meme-credit">8 passengers. 1 headlight.</span></div>
    </section>
    <div className="agenda-strip"><span>100% AGENDA</span><span>0% SHAME</span><span>∞ NOSE DIFF</span></div>
    <Lore/>
    <FogLab/>
    <HaterCourt/>
    <section className="ballot section-block">
      <div><p className="eyebrow">pick a side. ruin the group chat.</p><h2>Glazer or hater?</h2><p>Be honest. We only judge a little.</p></div>
      <div><div className="choices"><button className="button" aria-pressed={vote === 'goat'} onClick={() => dispatch(castVote('goat'))}>🐐 He’s my GOAT</button><button className="button" aria-pressed={vote === 'merchant'} onClick={() => dispatch(castVote('merchant'))}>🌫️ Fog merchant tbh</button></div>
        <p aria-live="polite">{vote === 'goat' ? 'Elite ball knowledge. Your fan card is glowing.' : vote === 'merchant' ? 'Hater card issued. Rudolph still delivered your presents.' : 'Your pick gets saved to your fan card.'}</p></div>
    </section>
    <div className="next-chaos"><Link className="button solid" to="/fog">Can YOU carry Christmas? Play Fog Run</Link><Link className="button" to="/rankings">Rank the passengers</Link></div>
  </>
}
