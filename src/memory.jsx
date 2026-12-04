import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'

// État partagé du visiteur :
// - memory : les souvenirs de 2046 qui s'effacent (variable CSS --m)
// - chips  : les « jetons de mémoire » gagnés en explorant (aucune valeur réelle)
// - views  : l'intérêt observé pour chaque salle, qui nourrit l'IA de la roulette
const Ctx = createContext(null)

const load = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d }
}
const save = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* stockage indisponible */ }
}

export function MemoryProvider({ children }) {
  const saved = load('musee-prefs', {})
  const [memory, setMemory] = useState(100)
  const [seen, setSeen] = useState(() => new Set())
  const [chips, setChips] = useState(() => load('musee-chips', 20))
  const [views, setViews] = useState(() => load('musee-views', {}))
  const [toastMsg, setToastMsg] = useState(null)
  const toastTimer = useRef(0)
  const [prefs, setPrefs] = useState({
    size: saved.size ?? 1, contrast: !!saved.contrast, calm: !!saved.calm,
    freeze: !!saved.freeze, spacing: !!saved.spacing, sound: saved.sound ?? true,
  })

  useEffect(() => {
    if (prefs.freeze) return
    const id = setInterval(() => setMemory(m => Math.max(15, m - 1)), 2500)
    return () => clearInterval(id)
  }, [prefs.freeze])

  useEffect(() => {
    const r = document.documentElement
    r.style.setProperty('--m', prefs.freeze ? 1 : memory / 100)
    r.style.setProperty('--scale', [0.92, 1, 1.12, 1.25][prefs.size])
    r.dataset.contrast = prefs.contrast ? 'on' : ''
    r.dataset.calm = prefs.calm ? 'on' : ''
    r.dataset.spacing = prefs.spacing ? 'on' : ''
    save('musee-prefs', prefs)
  }, [memory, prefs])

  useEffect(() => save('musee-chips', chips), [chips])
  useEffect(() => save('musee-views', views), [views])

  const toast = useCallback(msg => {
    setToastMsg(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(null), 3200)
  }, [])

  // Une découverte : ravive la mémoire ; la première fois, rapporte des jetons
  // et signale à l'IA l'intérêt pour la salle concernée.
  const seenRef = useRef(new Set())
  const revive = useCallback((amount = 8, key, room) => {
    setMemory(m => Math.min(100, m + amount))
    if (!key || seenRef.current.has(key)) return
    seenRef.current.add(key)
    setSeen(new Set(seenRef.current))
    setChips(c => c + 3)
    if (room) setViews(v => ({ ...v, [room]: (v[room] || 0) + 1 }))
  }, [])

  return (
    <Ctx.Provider value={{ memory, revive, seen, prefs, setPrefs, chips, setChips, views, setViews, toast, toastMsg }}>
      {children}
    </Ctx.Provider>
  )
}

export const useMemory = () => useContext(Ctx)
