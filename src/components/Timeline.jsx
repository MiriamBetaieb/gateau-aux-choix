import { useMemo, useState } from 'react'
import { timeline, NOW, rooms } from '../data.js'
import { useMemory } from '../memory.jsx'

const roomName = id => rooms.find(r => r.id === id)?.name

export default function Timeline() {
  const [year, setYear] = useState(2019)
  const { revive } = useMemory()
  const years = useMemo(() => [...new Set(timeline.map(e => e.y))], [])

  // L'année la plus proche qui porte un événement
  const near = years.reduce((a, b) => (Math.abs(b - year) < Math.abs(a - year) ? b : a))
  const items = timeline.filter(e => e.y === near)
  const future = near > NOW

  const set = y => {
    setYear(y)
    const e = timeline.find(x => x.y === y)
    if (e) revive(3, 'y' + y, e.room)
  }

  return (
    <section className="band frise" id="frise" data-era="2010" aria-labelledby="frise-t">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="frise-t">Quarante ans, une seule frise</h2>
          <p>De 2006 à aujourd'hui : des archives vérifiées. De 2027 à 2046 : nos souvenirs du futur, encore fragiles.</p>
        </div>

        <div className="rail" role="group" aria-label="Années de la frise">
          <div className="rail-now" style={{ left: ((NOW - 2006) / 40) * 100 + '%' }}><span>Aujourd'hui</span></div>
          {years.map(y => (
            <button key={y} className={'tick' + (y === near ? ' on' : '') + (y > NOW ? ' fut' : '')}
              style={{ left: ((y - 2006) / 40) * 100 + '%' }} onClick={() => set(y)} aria-pressed={y === near}
              aria-label={`Année ${y}`}><span>{y}</span></button>
          ))}
        </div>
        <label className="sr" htmlFor="yr">Choisir une année</label>
        <input id="yr" type="range" min="2006" max="2046" value={year} onChange={e => set(+e.target.value)} />

        <div className={'frise-card' + (future ? ' future' : '')} aria-live="polite">
          <div className="frise-year">
            <strong>{near}</strong>
            <span className={'badge ' + (future ? 'fut' : 'real')}>{future ? 'Souvenir du futur' : 'Archive vérifiée'}</span>
          </div>
          <div className="frise-items">
            {items.map(e => (
              <article key={e.t} className={future ? 'mem-text' : ''}>
                <h3>{e.t}</h3>
                <p>{e.d}</p>
                <a className="room-link" href="#salles">Salle {roomName(e.room)}</a>
              </article>
            ))}
          </div>
        </div>
        <p className="note">Les souvenirs du futur sont une fiction imaginée pour la Nuit de l'Info. Tout le reste est réel.</p>
      </div>
    </section>
  )
}
