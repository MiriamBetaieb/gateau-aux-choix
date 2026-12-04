import { useRef, useState } from 'react'
import { useMemory } from '../memory.jsx'
import { timeline } from '../data.js'
import { sfx } from '../sound.js'

const links = [
  ['#frise', 'La frise'],
  ['#salles', 'Les salles'],
  ['#visite', 'Visite guidée'],
  ['#curiosites', 'Curiosités'],
  ['#billets', 'Billetterie'],
  ['#roulette', 'Roulette'],
]

export default function Header({ year }) {
  const { memory, prefs, chips, setChips, toast } = useMemory()
  const [open, setOpen] = useState(false)
  const clicks = useRef([])
  const level = prefs.freeze ? 100 : memory

  // Mode aléatoire : une pièce au hasard, comme un tirage
  const random = () => {
    const p = timeline[Math.floor(Math.random() * timeline.length)]
    if (prefs.sound) sfx.chip()
    window.dispatchEvent(new CustomEvent('open-piece', { detail: p.t }))
    setOpen(false)
  }

  // Easter egg : 7 clics rapides sur le logo
  const logo = e => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter(t => now - t < 2500), now]
    if (clicks.current.length >= 7) {
      e.preventDefault()
      clicks.current = []
      setChips(c => c + 7)
      if (prefs.sound) sfx.jackpot()
      toast('7 · 7 · 7 ! Le fondateur du musée vous offre 7 jetons.')
    }
  }

  return (
    <header className="top">
      <a className="brand" href="#top" aria-label="Accueil du musée" onClick={logo}>
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path d="M7 27V14a9 9 0 0 1 18 0v13" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="16" cy="15" r="3.4" fill="var(--sun)" />
        </svg>
        <span>Souvenirs du Futur</span>
      </a>
      <p className="era-year" aria-hidden="true"><span>Vous êtes en</span> <strong>{year}</strong></p>
      <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(o => !o)}>
        {open ? 'Fermer' : 'Menu'}
      </button>
      <nav id="nav" className={open ? 'open' : ''} aria-label="Navigation principale">
        {links.map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>)}
        <button className="dice-btn" onClick={random}>Au hasard</button>
      </nav>
      <div className="hud">
        <a className="chips-pill" href="#roulette" title="Jetons de mémoire : à miser sur la Roulette du Futur">
          <span className="chip-dot" aria-hidden="true" /> {chips} <span className="sr">jetons</span>
        </a>
        <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={level}
          aria-label="Niveau de mémoire du futur" title="Vos souvenirs de 2046 s'effacent. Explorez pour les raviver.">
          <span className="meter-l">Mémoire</span>
          <span className="meter-bar"><i style={{ width: level + '%' }} /></span>
        </div>
      </div>
    </header>
  )
}
