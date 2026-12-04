import { useEffect, useRef, useState } from 'react'
import { rooms, timeline, NOW } from '../data.js'
import { useMemory } from '../memory.jsx'
import Namib from './Namib.jsx'

export default function Rooms() {
  const [active, setActive] = useState('explorer')
  const [piece, setPiece] = useState(null)
  const { revive, seen } = useMemory()
  const dlg = useRef(null)
  const room = rooms.find(r => r.id === active)
  const pieces = timeline.filter(e => e.room === active)
  const total = timeline.length
  const found = timeline.filter(e => seen.has('p' + e.t)).length

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (piece && !d.open) d.showModal()
    if (!piece && d.open) d.close()
  }, [piece])

  const open = p => { setPiece(p); revive(8, 'p' + p.t, p.room) }

  // La roulette peut ouvrir une pièce directement dans sa salle
  useEffect(() => {
    const h = e => {
      const p = timeline.find(x => x.t === e.detail)
      if (!p) return
      setActive(p.room)
      document.getElementById('salles')?.scrollIntoView()
      setPiece(p)
      revive(8, 'p' + p.t, p.room)
    }
    window.addEventListener('open-piece', h)
    return () => window.removeEventListener('open-piece', h)
  }, [revive])

  const onKey = (e, i) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    const next = rooms[(i + dir + rooms.length) % rooms.length]
    setActive(next.id)
    document.getElementById('tab-' + next.id)?.focus()
  }

  return (
    <section className="band salles" id="salles" data-era="2018" aria-labelledby="salles-t" style={{ '--room': room.color }}>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="salles-t">Cinq salles thématiques</h2>
          <p>Choisissez une salle, puis approchez-vous d'une œuvre pour lire son cartel. Vous avez examiné {found} pièce{found > 1 ? 's' : ''} sur {total}.</p>
        </div>

        <div className="tabs" role="tablist" aria-label="Salles du musée">
          {rooms.map((r, i) => (
            <button key={r.id} id={'tab-' + r.id} role="tab" aria-selected={r.id === active} aria-controls="room-panel"
              tabIndex={r.id === active ? 0 : -1} onClick={() => setActive(r.id)} onKeyDown={e => onKey(e, i)}
              style={{ '--c': r.color }}>
              <small>{r.tag}</small>{r.name}
            </button>
          ))}
        </div>

        <div id="room-panel" role="tabpanel" aria-labelledby={'tab-' + active} className="room">
          <p className="room-pitch">{room.pitch}</p>
          <ul className="pieces">
            {pieces.map(p => (
              <li key={p.t}>
                <button className={'piece' + (p.y > NOW ? ' fut' : '') + (seen.has('p' + p.t) ? ' seen' : '')} onClick={() => open(p)}>
                  <span className="piece-y">{p.y}</span>
                  <span className="piece-t">{p.t}</span>
                  <span className="piece-k">{p.y > NOW ? 'Souvenir du futur' : 'Archive'}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Namib />
      </div>

      <dialog ref={dlg} className="cartel" onClose={() => setPiece(null)} aria-labelledby="cartel-t">
        {piece && (
          <>
            <p className="cartel-k">{room.tag} · {room.name} · {piece.y > NOW ? 'Souvenir du futur (fiction)' : 'Archive vérifiée'}</p>
            <h3 id="cartel-t">{piece.t}</h3>
            <p className="cartel-y">{piece.y}</p>
            <p>{piece.d}</p>
            <form method="dialog"><button className="btn">Revenir à la salle</button></form>
          </>
        )}
      </dialog>
    </section>
  )
}
