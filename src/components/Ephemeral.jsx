import { useEffect, useState } from 'react'
import CtrlAltTab from './CtrlAltTab.jsx'

// L'exposition éphémère disparaît au lever du jour,
// à la fin de la Nuit de l'Info (4 décembre 2026, 8 h, heure de Paris).
const END = new Date('2026-12-04T08:00:00+01:00').getTime()

const parts = ms => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
}

const works = [
  { t: 'Le café de 3 h du matin', d: "Une tasse vide, signée par toute une équipe. Prêtée par une école d'ingénieurs." },
  { t: 'Le premier commit', d: "« init » : quatre lettres, et tout commence. Projeté sur le mur nord." },
  { t: 'Le tableau blanc', d: "Couvert de flèches, d'idées raturées, et d'une seule qui a survécu." },
]

export default function Ephemeral() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const left = END - now
  const [h, m, s] = parts(left)
  const over = left <= 0
  const pad = n => String(n).padStart(2, '0')

  return (
    <section data-era="2031" className="band ephemere" id="ephemere" aria-labelledby="eph-t">
      <div className="wrap eph-in">
        <div>
          <p className="kicker">Exposition éphémère</p>
          <h2 id="eph-t">Une nuit pour inventer</h2>
          <p>Une exposition qui n'existe que le temps d'une nuit, consacrée aux nuits de travail qui ont fait avancer le monde. À l'aube, elle s'efface.</p>
        </div>
        <div className="clock" role="timer" aria-label={over ? 'Exposition terminée' : `Fermeture dans ${h} heures et ${m} minutes`}>
          {over ? <p className="clock-over">L'exposition s'est effacée avec le jour. Merci d'être venus.</p> : (
            <>
              <span className="clock-l">Fermeture dans</span>
              <span className="clock-v">{pad(h)}<i>:</i>{pad(m)}<i>:</i>{pad(s)}</span>
            </>
          )}
        </div>
      </div>
      <ul className="wrap eph-works">
        {works.map((w, i) => (
          <li key={w.t} style={{ opacity: over ? 0.25 : 1 - i * 0.08 }}>
            <h3>{w.t}</h3><p>{w.d}</p>
          </li>
        ))}
      </ul>
      <div className="wrap"><CtrlAltTab /></div>
    </section>
  )
}
