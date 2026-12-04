import { useEffect, useState } from 'react'
import { tour } from '../data.js'
import { useMemory } from '../memory.jsx'
import LiveNow from './LiveNow.jsx'
import IotLab from './IotLab.jsx'

// Lumen, la guide : une petite lanterne qui a voyagé dans le temps.
function Lumen({ talking }) {
  return (
    <svg className={'lumen' + (talking ? ' talk' : '')} viewBox="0 0 120 150" aria-hidden="true">
      <ellipse cx="60" cy="142" rx="34" ry="6" fill="#000" opacity=".2" />
      <path d="M48 10 H 72 L 76 24 H 44Z" fill="#0b1d8f" />
      <rect x="28" y="24" width="64" height="96" rx="20" fill="#f4f6ff" stroke="#0b1d8f" strokeWidth="4" />
      <rect x="38" y="34" width="44" height="64" rx="14" fill="var(--sun)" className="glow" />
      <circle cx="51" cy="60" r="4" fill="#0b0d1a" /><circle cx="69" cy="60" r="4" fill="#0b0d1a" />
      <path className="mouth" d="M52 76 Q 60 82 68 76" stroke="#0b0d1a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="36" y="118" width="48" height="12" rx="4" fill="#0b1d8f" />
    </svg>
  )
}

export default function Tour() {
  const [i, setI] = useState(0)
  const [talking, setTalking] = useState(false)
  const { revive, prefs } = useMemory()
  const [typed, setTyped] = useState(0)
  const [stamp, setStamp] = useState(() => new Date())
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
  const step = tour[i]

  useEffect(() => () => { if (canSpeak) speechSynthesis.cancel() }, [canSpeak])

  // Lumen écrit en temps réel, lettre par lettre
  useEffect(() => {
    const full = tour[i].text.length
    const calm = prefs.calm || matchMedia('(prefers-reduced-motion: reduce)').matches
    setStamp(new Date())
    if (calm) { setTyped(full); return }
    setTyped(0)
    const id = setInterval(() => setTyped(t => (t >= full ? (clearInterval(id), t) : t + 2)), 24)
    return () => clearInterval(id)
  }, [i, prefs.calm])

  const go = n => {
    if (canSpeak) speechSynthesis.cancel()
    setTalking(false)
    setI(n)
    revive(5, 't' + n)
  }

  const speak = () => {
    if (!canSpeak) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(step.text)
    u.lang = 'fr-FR'
    u.rate = 0.95
    u.onend = () => setTalking(false)
    setTalking(true)
    speechSynthesis.speak(u)
  }

  return (
    <section data-era="2026" className="band visite" id="visite" aria-labelledby="visite-t">
      <div className="wrap"><LiveNow /></div>
      <div className="wrap visite-in">
        <div>
          <h2 id="visite-t">La visite guidée de Lumen</h2>
          <p>Huit arrêts, environ dix minutes. Lumen peut lire chaque étape à voix haute.</p>
          <ol className="stops">
            {tour.map((s, n) => (
              <li key={s.stop}>
                <button className={n === i ? 'on' : n < i ? 'done' : ''} aria-current={n === i ? 'step' : undefined} onClick={() => go(n)}>
                  <span className="dot" aria-hidden="true" />{s.stop}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="guide">
          <Lumen talking={talking} />
          <div className="bubble" aria-live="polite">
            <p className="bubble-k"><span className="online" aria-hidden="true" />Lumen · {stamp.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · arrêt {i + 1} sur {tour.length} · {step.stop}</p>
            <p className="bubble-t">
              <span aria-hidden="true">{step.text.slice(0, typed)}{typed < step.text.length && <span className="type-caret" />}</span>
              <span className="sr">{step.text}</span>
            </p>
            <div className="bubble-act">
              <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>Précédent</button>
              {canSpeak && <button className="btn ghost-d" onClick={talking ? () => { speechSynthesis.cancel(); setTalking(false) } : speak}>
                {talking ? 'Arrêter la voix' : 'Écouter'}
              </button>}
              <button className="btn sun" onClick={() => go(i + 1)} disabled={i === tour.length - 1}>Suivant</button>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap"><IotLab /></div>
    </section>
  )
}
