import { useEffect, useRef, useState } from 'react'
import { useMemory } from '../memory.jsx'
import { sfx } from '../sound.js'

// Toasts + easter egg du code Konami (↑ ↑ ↓ ↓ ← → ← → B A) : pluie de jetons.
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

export default function Extras() {
  const { toastMsg, toast, setChips, prefs } = useMemory()
  const [rain, setRain] = useState(false)
  const pos = useRef(0)

  useEffect(() => {
    const h = e => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      pos.current = k === KONAMI[pos.current] ? pos.current + 1 : k === KONAMI[0] ? 1 : 0
      if (pos.current === KONAMI.length) {
        pos.current = 0
        setChips(c => c + 77)
        if (prefs.sound) sfx.jackpot()
        toast('JACKPOT ! Code secret de 2046 : +77 jetons de mémoire.')
        setRain(true)
        setTimeout(() => setRain(false), 3000)
      }
    }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [setChips, toast, prefs.sound])

  return (
    <>
      <div className="toast" role="status" aria-live="polite">{toastMsg && <p>{toastMsg}</p>}</div>
      {rain && (
        <div className="rain" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <i key={i} style={{ left: (i * 37) % 100 + '%', animationDelay: (i % 9) * 0.12 + 's', background: ['#ffd23f', '#ff6b5a', '#5ef2ff', '#e59cff'][i % 4] }} />
          ))}
        </div>
      )}
    </>
  )
}
