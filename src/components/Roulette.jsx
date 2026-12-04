import { useEffect, useMemo, useRef, useState } from 'react'
import { rooms, timeline } from '../data.js'
import { useMemory } from '../memory.jsx'
import { priors, wheelProbs, pick, recommend, advice, payout, confidence } from '../ai.js'
import { sfx } from '../sound.js'
import Blackjack from './Blackjack.jsx'

const AVATARS = [
  { id: 'reveuse', name: 'La Rêveuse', c: '#ffd23f', mark: '★' },
  { id: 'inventeur', name: "L'Inventeur", c: '#ff6b5a', mark: '✚' },
  { id: 'exploratrice', name: "L'Exploratrice", c: '#5ef2ff', mark: '▲' },
  { id: 'archiviste', name: "L'Archiviste", c: '#e59cff', mark: '◆' },
]
const BETS = [0, 1, 5, 10, 25]
// Flux de données décoratifs : années, probabilités et code binaire
const STREAM = Array.from({ length: 60 }, (_, i) => (i % 3 ? (2006 + ((i * 7) % 41)) : (0.05 + ((i * 37) % 90) / 100).toFixed(2))).join(' ')
const STREAM2 = Array.from({ length: 60 }, (_, i) => ((i * 2654435761) >>> 0).toString(2).slice(0, 8)).join(' ')
const SPIN_MS = 4200

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* rien */ } }

// Arc d'une case de la roue (angles en degrés, 0 = en haut)
function arc(a0, a1, r = 180) {
  const p = a => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r]
  const [x0, y0] = p(a0)
  const [x1, y1] = p(a1)
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`
}

export function Chip({ avatar, size = 44 }) {
  const a = AVATARS.find(x => x.id === avatar) || AVATARS[0]
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="chip-svg">
      <circle cx="20" cy="20" r="19" fill={a.c} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="18" y="1" width="4" height="7" fill="#05050f" transform={`rotate(${i * 45} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="11" fill="#05050f" />
      <text x="20" y="25" textAnchor="middle" fontSize="13" fill={a.c}>{a.mark}</text>
    </svg>
  )
}

export default function Roulette() {
  const { chips, setChips, views, seen, prefs, toast, memory } = useMemory()
  const [boot, setBoot] = useState('off')
  const [game, setGame] = useState('roulette')
  const [clock, setClock] = useState(() => new Date())
  const [feedback, setFeedback] = useState(() => load('musee-feedback', {}))
  const [liked, setLiked] = useState(() => load('musee-liked', []))
  const [shown, setShown] = useState([])
  const [fair, setFair] = useState(false)
  const [betRoom, setBetRoom] = useState(null)
  const [bet, setBet] = useState(5)
  const [rot, setRot] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const [rated, setRated] = useState(false)
  const [avatar, setAvatar] = useState(() => load('musee-avatar', 'reveuse'))
  const timers = useRef([])
  const stage = useRef(null)

  // Effet de casque VR : la scène s'incline légèrement en suivant le pointeur
  const tilt = e => {
    if (prefs.calm || e.pointerType !== 'mouse' || !stage.current) return
    const r = stage.current.getBoundingClientRect()
    stage.current.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    stage.current.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  const untilt = () => {
    stage.current?.style.setProperty('--tx', 0)
    stage.current?.style.setProperty('--ty', 0)
  }

  useEffect(() => save('musee-feedback', feedback), [feedback])
  useEffect(() => save('musee-liked', liked), [liked])
  useEffect(() => save('musee-avatar', avatar), [avatar])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Horloge de la visière
  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Démarrage de la visière VR la première fois que la salle apparaît
  useEffect(() => {
    const el = stage.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (prefs.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      setBoot('on')
      timers.current.push(setTimeout(() => setBoot('done'), 2100))
    }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [prefs.calm])

  const arms = useMemo(() => priors(views, feedback), [views, feedback])
  const probs = useMemo(() => wheelProbs(arms, fair), [arms, fair])
  const seenTitles = useMemo(() => timeline.filter(e => seen.has('p' + e.t)).map(e => e.t), [seen])
  const tip = advice(arms, probs, chips)
  const stake = Math.min(bet, chips)

  // Découpage de la roue
  const segs = probs.map((p, i) => {
    const before = probs.slice(0, i).reduce((s, x) => s + x, 0)
    return { ...rooms[i], p, a0: before * 360, a1: (before + p) * 360 }
  })

  const reduced = () => prefs.calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const spin = () => {
    if (spinning) return
    if (betRoom && stake <= 0 && bet > 0) { toast("Plus de jetons : explorez le musée pour en gagner."); return }
    const idx = pick(probs)
    const s = segs[idx]
    const target = s.a0 + (s.a1 - s.a0) * (0.25 + Math.random() * 0.5)
    const base = Math.ceil(rot / 360) * 360
    const fast = reduced()
    const next = base + (fast ? 360 : 360 * 5) - target
    setRot(next)
    setSpinning(true)
    setResult(null)
    setRated(false)
    const dur = fast ? 50 : SPIN_MS
    if (prefs.sound && !fast) {
      // des tics qui ralentissent comme une vraie bille
      let t = 0
      for (let k = 0; t < dur - 200; k++) {
        timers.current.push(setTimeout(sfx.tick, t))
        t += 40 + k * k * 0.9
      }
    }
    timers.current.push(setTimeout(() => {
      const room = rooms[idx]
      const rec = recommend(room.id, { seenTitles, liked, shown })
      const wager = betRoom ? stake : 0
      const win = betRoom === room.id
      const gain = win ? Math.floor(wager * payout(probs[idx])) - wager : -wager
      if (wager) setChips(c => Math.max(0, c + gain))
      setShown(sh => [...sh, rec.item.t])
      setResult({ room, rec, win, gain, wager, p: probs[idx] })
      setSpinning(false)
      if (prefs.sound) (win && wager ? sfx.win : wager ? sfx.lose : sfx.chip)()
    }, dur))
  }

  const rate = up => {
    if (!result || rated) return
    const id = result.room.id
    setFeedback(f => {
      const cur = f[id] || { up: 0, down: 0 }
      return { ...f, [id]: { ...cur, [up ? 'up' : 'down']: cur[up ? 'up' : 'down'] + 1 } }
    })
    if (up) setLiked(l => [...new Set([...l, result.rec.item.t])])
    setRated(true)
    if (prefs.sound) sfx.chip()
    toast(up ? `Noté ! La case ${result.room.name} va grandir sur la roue.` : `Compris. La case ${result.room.name} va rétrécir.`)
  }

  const reset = () => {
    setFeedback({})
    setLiked([])
    setShown([])
    setResult(null)
    toast("L'IA a tout oublié. La roue repart de zéro.")
  }

  const openPiece = t => window.dispatchEvent(new CustomEvent('open-piece', { detail: t }))
  const pct = x => Math.round(x * 100) + ' %'

  return (
    <section className="band roulette" id="roulette" data-era="2046" aria-labelledby="rou-t" onPointerMove={tilt} onPointerLeave={untilt} ref={stage}>
      <div className="vr-bg" aria-hidden="true">
        <div className="vr-sky" />
        <div className="vr-floor" />
        <div className="vr-scan" />
        {Array.from({ length: 26 }, (_, i) => (
          <i key={i} className="vr-dot" style={{ left: (i * 41) % 100 + '%', animationDelay: -(i * 0.83) + 's', animationDuration: 9 + (i % 5) * 2 + 's' }} />
        ))}
      </div>
      <div className="vr-stream left" aria-hidden="true"><div>{STREAM}</div></div>
      <div className="vr-stream right" aria-hidden="true"><div>{STREAM2}</div></div>
      <div className="vr-visor" aria-hidden="true">
        <span className="hud-tl">VISIÈRE ACTIVE · 90 Hz · IPD 63 mm</span>
        <span className="hud-tr">2046 · {String(clock.getHours()).padStart(2, '0')}:{String(clock.getMinutes()).padStart(2, '0')}:{String(clock.getSeconds()).padStart(2, '0')}</span>
        <span className="hud-bl">JETONS {chips} · MÉMOIRE {prefs.freeze ? 100 : memory} %</span>
        <span className="hud-br">SALLE DES PROBABILITÉS · NIVEAU −1</span>
      </div>
      {boot === 'on' && (
        <div className="vr-boot" aria-hidden="true">
          <p>INITIALISATION DE LA VISIÈRE…</p>
          <p>CALIBRAGE DES YEUX · OK</p>
          <p>CHARGEMENT DE LA SALLE 2046 · OK</p>
          <p className="go">BIENVENUE DANS LE FUTUR</p>
        </div>
      )}
      <div className="wrap">
        <div className="sec-head">
          <p className="kicker vr-kicker">Salle des Probabilités · 2046 · immersion<span className="caret" aria-hidden="true" /></p>
          <h2 id="rou-t">{game === 'roulette' ? 'La Roulette du Futur' : 'Le Blackjack du Futur'}</h2>
          <p>{game === 'roulette'
            ? "Misez vos jetons de mémoire sur une salle. La roue choisit, puis Lumen, la croupière IA, vous recommande une pièce selon vos goûts. Les cases ne sont pas égales : elles reflètent ce que l'IA a appris de votre visite."
            : "Asseyez-vous entre Ada et Turing, deux joueuses et joueurs IA. Chacun mise et joue sa main, puis le croupier retourne sa carte cachée : vous, eux, ou personne ne gagne. Chaque carte est une pièce du musée, et Lumen calcule vos chances en direct."}</p>
        </div>

        <div className="game-switch" role="tablist" aria-label="Choisir un jeu" data-g={game}>
          <span className="gs-thumb" aria-hidden="true" />
          <button role="tab" id="tab-roulette" aria-selected={game === 'roulette'} aria-controls="game-panel" onClick={() => setGame('roulette')}
            onKeyDown={e => (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && (setGame(game === 'roulette' ? 'blackjack' : 'roulette'), document.getElementById(game === 'roulette' ? 'tab-blackjack' : 'tab-roulette')?.focus())}
            tabIndex={game === 'roulette' ? 0 : -1}>Roulette</button>
          <button role="tab" id="tab-blackjack" aria-selected={game === 'blackjack'} aria-controls="game-panel" onClick={() => setGame('blackjack')}
            onKeyDown={e => (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && (setGame(game === 'roulette' ? 'blackjack' : 'roulette'), document.getElementById(game === 'roulette' ? 'tab-blackjack' : 'tab-roulette')?.focus())}
            tabIndex={game === 'blackjack' ? 0 : -1}>Blackjack</button>
        </div>

        <div id="game-panel" role="tabpanel" aria-labelledby={'tab-' + game}>
        {game === 'blackjack' ? <Blackjack /> : (<>
        <div className="rou-grid">
          <div className="wheel-box hud-frame" data-hud="HOLO-ROUE · PROJECTION 2046">
            <div className="pointer" aria-hidden="true" />
            <div className="holo-ring r1" aria-hidden="true" />
            <div className="holo-ring r2" aria-hidden="true" />
            <svg viewBox="-200 -200 400 400" className="wheel" role="img"
              aria-label={`Roue de ${rooms.length} cases : ` + segs.map(s => `${s.name} ${pct(s.p)}`).join(', ')}>
              <defs>
                {segs.map(sg => (
                  <radialGradient key={sg.id} id={'seg-' + sg.id} cx="0" cy="0" r="180" gradientUnits="userSpaceOnUse">
                    <stop offset=".25" style={{ stopColor: `color-mix(in oklab, ${sg.color}, #05050f 70%)` }} />
                    <stop offset=".62" style={{ stopColor: `color-mix(in oklab, ${sg.color}, #05050f 22%)` }} />
                    <stop offset="1" stopColor={sg.color} />
                  </radialGradient>
                ))}
                <linearGradient id="rim" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox">
                  <stop offset="0" stopColor="#3a2a12" /><stop offset=".5" stopColor="#1a1208" /><stop offset="1" stopColor="#3a2a12" />
                </linearGradient>
                <radialGradient id="hub" cx="-.3" cy="-.3" r="1.2"><stop offset="0" stopColor="#ffe9a8" /><stop offset=".5" stopColor="#f5c451" /><stop offset="1" stopColor="#8a6418" /></radialGradient>
              </defs>
              <circle r="198" fill="url(#rim)" />
              <circle r="186" fill="none" stroke="var(--gold)" strokeWidth="2" opacity=".8" />
              <g style={{ transform: `rotate(${rot}deg)`, transition: spinning && !reduced() ? `transform ${SPIN_MS}ms cubic-bezier(.12,.7,.08,1)` : 'transform .9s ease' }}>
                {segs.map(sg => {
                  const mid = (sg.a0 + sg.a1) / 2
                  return (
                    <g key={sg.id}>
                      <path d={arc(sg.a0, sg.a1, 178)} fill={`url(#seg-${sg.id})`} stroke="var(--gold)" strokeWidth="1.5" strokeOpacity=".85" />
                      <g transform={`rotate(${mid - 90}) translate(122 0)`}>
                        <text textAnchor="middle" dy="-2" className="wheel-l">{sg.name}</text>
                        <text textAnchor="middle" dy="17" className="wheel-p">{pct(sg.p)}</text>
                      </g>
                    </g>
                  )
                })}
                <circle r="64" fill="none" stroke="var(--gold)" strokeWidth="1" opacity=".5" />
                {Array.from({ length: 40 }, (_, i) => (
                  <circle key={i} cx={Math.sin(i * 0.157) * 192} cy={-Math.cos(i * 0.157) * 192} r="2.4" fill={i % 2 ? '#fff4d6' : 'var(--gold)'} opacity=".85" />
                ))}
              </g>
              <circle r="48" fill="#0a0b24" stroke="url(#hub)" strokeWidth="6" />
              <circle r="38" fill="none" stroke="var(--gold)" strokeWidth="1" opacity=".5" />
              <text textAnchor="middle" dy="8" className="wheel-c">2046</text>
            </svg>
            <label className="check fair">
              <input type="checkbox" checked={fair} onChange={e => setFair(e.target.checked)} disabled={spinning} />
              Mode équitable : toutes les cases égales, sans l'IA
            </label>
          </div>

          <div className="table hud-frame" data-hud="TABLE DE MISE · JETONS">
            <div className="purse">
              <Chip avatar={avatar} size={52} />
              <div>
                <p className="purse-v" aria-live="polite"><strong>{chips}</strong> jetons de mémoire</p>
                <p className="purse-s">+3 jetons par nouvelle découverte dans le musée</p>
              </div>
            </div>

            <fieldset className="avatars">
              <legend>Votre jeton</legend>
              {AVATARS.map(a => (
                <button key={a.id} aria-pressed={avatar === a.id} onClick={() => setAvatar(a.id)} title={a.name}>
                  <Chip avatar={a.id} size={34} /><span>{a.name}</span>
                </button>
              ))}
            </fieldset>

            <fieldset className="bets">
              <legend>1. Choisissez une salle</legend>
              <div className="bet-rooms">
                {segs.map(s => (
                  <button key={s.id} aria-pressed={betRoom === s.id} onClick={() => setBetRoom(b => (b === s.id ? null : s.id))} style={{ '--c': s.color }}>
                    <span className="br-n">{s.name}</span>
                    <span className="br-o">{pct(s.p)} · ×{payout(s.p)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="bets">
              <legend>2. Votre mise</legend>
              <div className="bet-amt">
                {BETS.map(b => (
                  <button key={b} aria-pressed={bet === b} onClick={() => setBet(b)} disabled={b > chips && b !== 0}>{b === 0 ? 'Gratuit' : b}</button>
                ))}
              </div>
            </fieldset>
            <button className="btn spin" onClick={spin} disabled={spinning}>
              {spinning ? 'La roue tourne…' : betRoom && bet > 0 ? `Miser ${stake} sur ${rooms.find(r => r.id === betRoom).name}` : 'Lancer la roue (tour gratuit)'}
            </button>
          </div>
        </div>

        <div className="croupier">
          <div className="croupier-say hud-frame" data-hud="IA LUMEN · EN LIGNE">
            <p className="kicker">Lumen, croupière IA</p>
            <p aria-live="polite">{tip}</p>
          </div>

          <div className="result hud-frame" data-hud="RÉSULTAT · RECOMMANDATION" aria-live="polite">
            {result ? (
              <>
                <p className="res-head" style={{ '--c': result.room.color }}>
                  La bille s'arrête sur <strong>{result.room.name}</strong> ({pct(result.p)} de chances).{' '}
                  {result.wager ? (result.win ? `Gagné : +${result.gain} jetons !` : `Perdu : ${result.gain} jetons.`) : 'Tour gratuit.'}
                </p>
                <article className="rec" key={result.rec.item.t + shown.length}>
                  <span className="rec-y">{result.rec.item.y}{result.rec.item.f ? ' · fiction' : ''}</span>
                  <h3>{result.rec.item.t}</h3>
                  <p>{result.rec.item.d}</p>
                  <p className="why">
                    <strong>Pourquoi cette pièce ? </strong>
                    {result.rec.twin
                      ? `Elle ressemble à « ${result.rec.twin} », que vous avez ${liked.includes(result.rec.twin) ? 'aimée' : 'consultée'}${result.rec.words.length ? ` (mots en commun : ${result.rec.words.join(', ')})` : ''}.`
                      : "Vous ne l'avez pas encore vue : la roue vous propose une surprise dans cette salle."}
                  </p>
                  <div className="rec-act">
                    <button className="btn" onClick={() => rate(true)} disabled={rated}>Ça me parle</button>
                    <button className="btn" onClick={() => rate(false)} disabled={rated}>Pas pour moi</button>
                    <button className="link" onClick={() => openPiece(result.rec.item.t)}>Voir dans la salle</button>
                  </div>
                </article>
              </>
            ) : <p className="res-empty">Lancez la roue pour recevoir votre première recommandation.</p>}
          </div>
        </div>

        <details className="brain hud-frame" data-hud="NOYAU IA · TRANSPARENCE">
          <summary>Ce que l'IA sait de vous, et comment elle décide</summary>
          <table className="stack">
            <thead><tr><th>Salle</th><th>Pièces vues</th><th>Ça me parle</th><th>Pas pour moi</th><th>Part de la roue</th><th>Confiance</th><th>Gain</th></tr></thead>
            <tbody>
              {arms.map((a, i) => (
                <tr key={a.id}>
                  <td data-l="Salle">{rooms[i].name}</td><td data-l="Pièces vues" className="n">{views[a.id] || 0}</td>
                  <td data-l="Ça me parle" className="n">{feedback[a.id]?.up || 0}</td><td data-l="Pas pour moi" className="n">{feedback[a.id]?.down || 0}</td>
                  <td data-l="Part de la roue" className="n">{pct(probs[i])}</td><td data-l="Confiance" className="n">{pct(confidence(a))}</td><td data-l="Gain" className="n">×{payout(probs[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>Chaque salle est traitée comme une machine à sous (un « bandit manchot »). Lumen tient pour chacune une loi Beta : chaque pièce vue compte +0,5, chaque « Ça me parle » +2, chaque « Pas pour moi » +2 dans l'autre sens. La part de la roue est la moyenne de cette loi, avec un minimum de 8 % pour garder de la surprise. Les gains valent l'inverse de la probabilité : en moyenne, ni vous ni le musée ne gagnez.</p>
          <p>Dans la salle tirée, un modèle TF-IDF compare le texte des pièces à celles que vous avez vues ou aimées, et choisit la plus proche. Tout est calculé dans votre navigateur : aucune donnée n'est envoyée.</p>
          <button className="btn" onClick={reset}>Faire tout oublier à l'IA</button>
        </details>
        </>)}
        </div>
        <p className="note">Aucun argent réel. Les jetons ne s'achètent pas et ne valent rien hors du musée.</p>
      </div>
    </section>
  )
}
