import { useEffect, useState } from 'react'
import { useMemory } from '../memory.jsx'

// 2026, en direct : l'heure réelle du visiteur, le compte à rebours jusqu'en 2046,
// le temps écoulé depuis 2006 et sa visite. Tout est calculé à partir de son horloge.

const pad = n => String(n).padStart(2, '0')

function split(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}

// Années + jours exacts, en tenant compte des années bissextiles
function yearsDays(from, to) {
  let y = to.getFullYear() - from.getFullYear()
  const anniv = new Date(from)
  anniv.setFullYear(from.getFullYear() + y)
  if (anniv > to) { y--; anniv.setFullYear(from.getFullYear() + y) }
  const rest = split(to - anniv)
  return { y, ...rest }
}

export default function LiveNow() {
  const { seen, chips } = useMemory()
  const [now, setNow] = useState(() => new Date())
  const [start] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const to2046 = yearsDays(now, new Date(2046, 0, 1))
  const since2006 = yearsDays(new Date(2006, 0, 1), now)
  const visit = split(now - start)
  const date = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone?.split('/').pop()?.replace(/_/g, ' ')

  return (
    <div className="live" aria-label="2026 en direct">
      <div className="live-head">
        <span className="live-dot" aria-hidden="true" />
        <span className="live-tag">En direct</span>
        <span className="live-where">Vous êtes en 2026, maintenant{zone ? ` · heure de ${zone}` : ''}</span>
      </div>
      <div className="live-grid">
        <div className="live-clock">
          <time dateTime={now.toISOString()} className="live-time">
            {pad(now.getHours())}<i>:</i>{pad(now.getMinutes())}<i>:</i><b>{pad(now.getSeconds())}</b>
          </time>
          <p className="live-date">{date}</p>
        </div>
        <dl className="live-stats">
          <div>
            <dt>Avant 2046</dt>
            <dd>{to2046.y} ans {to2046.d} j <span>{pad(to2046.h)}:{pad(to2046.m)}:{pad(to2046.s)}</span></dd>
          </div>
          <div>
            <dt>Depuis 2006</dt>
            <dd>{since2006.y} ans {since2006.d} j <span>{pad(since2006.h)}:{pad(since2006.m)}:{pad(since2006.s)}</span></dd>
          </div>
          <div>
            <dt>Votre visite</dt>
            <dd>{visit.h ? `${visit.h} h ` : ''}{pad(visit.m)} min {pad(visit.s)} s</dd>
          </div>
          <div>
            <dt>Découvertes · jetons</dt>
            <dd>{seen.size} · {chips}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
