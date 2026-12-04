import { useState } from 'react'
import { useMemory } from '../memory.jsx'

const sizes = ['A−', 'A', 'A+', 'A++']

export default function AccessPanel() {
  const [open, setOpen] = useState(false)
  const { prefs, setPrefs } = useMemory()
  const flip = k => setPrefs(p => ({ ...p, [k]: !p[k] }))
  const opts = [
    ['contrast', 'Contraste renforcé'],
    ['spacing', 'Espacement de lecture'],
    ['calm', 'Réduire les animations'],
    ['freeze', 'Figer la mémoire (aucun effacement)'],
    ['sound', 'Sons du casino'],
  ]
  return (
    <div className="a11y">
      <button className="a11y-btn" aria-expanded={open} aria-controls="a11y-panel" onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="4" r="2.2" fill="currentColor" /><path d="M4 8h16M12 8v6m0 0-4 7m4-7 4 7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>
        <span>Accessibilité</span>
      </button>
      {open && (
        <div id="a11y-panel" className="a11y-panel" role="group" aria-label="Réglages d'accessibilité">
          <p className="a11y-h">Taille du texte</p>
          <div className="sizes">
            {sizes.map((s, i) => (
              <button key={s} aria-pressed={prefs.size === i} onClick={() => setPrefs(p => ({ ...p, size: i }))}>{s}</button>
            ))}
          </div>
          {opts.map(([k, l]) => (
            <label key={k} className="check"><input type="checkbox" checked={prefs[k]} onChange={() => flip(k)} /> {l}</label>
          ))}
        </div>
      )}
    </div>
  )
}
