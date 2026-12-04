import { useState } from 'react'
import { oddities } from '../data.js'
import { useMemory } from '../memory.jsx'

export default function Curiosities() {
  const [flipped, setFlipped] = useState(() => new Set())
  const { revive } = useMemory()
  const toggle = n => {
    setFlipped(s => { const c = new Set(s); if (c.has(n)) c.delete(n); else c.add(n); return c })
    revive(4, 'c' + n)
  }
  return (
    <section data-era="2038" className="band curio" id="curiosites" aria-labelledby="curio-t">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="curio-t">Le cabinet des curiosités</h2>
          <p>Inventions géniales, inutiles ou franchement étranges, nées entre 2030 et 2045. Retournez une étiquette pour lire son histoire.</p>
        </div>
        <ul className="drawers">
          {oddities.map(o => {
            const on = flipped.has(o.n)
            return (
              <li key={o.n}>
                <button className={'drawer' + (on ? ' on' : '')} aria-expanded={on} onClick={() => toggle(o.n)}>
                  <span className="drawer-n">{o.n} · {o.y}</span>
                  <span className="drawer-t">{o.t}</span>
                  <span className="drawer-d">{on ? o.d : "Retourner l'étiquette"}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="note">Collection imaginaire, en hommage aux inventeurs du concours Lépine.</p>
      </div>
    </section>
  )
}
