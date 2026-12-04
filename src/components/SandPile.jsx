import { useEffect, useRef, useState } from 'react'
import { sand } from '../sandStore.js'
import { useMemory } from '../memory.jsx'

// Tout le sable tombé de la gravure de 2006 finit ici, au bout du voyage :
// une dune faite des vrais grains (mêmes couleurs), qui grandit avec les dégâts.

const G = 3 // taille d'un grain
const MAX = 5200 // grains pour une gravure entièrement effritée
const H = 150

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Place les grains un par un, comme du sable qui s'écoule et glisse sur les pentes
function settle(n, w, colors) {
  const cols = Math.max(1, Math.floor(w / G))
  const hgt = new Array(cols).fill(0)
  const r = rng(46)
  const peaks = [0.22, 0.5, 0.8]
  const out = []
  for (let i = 0; i < n; i++) {
    const p = peaks[i % 3]
    let c = Math.round((p + (r() + r() + r() - 1.5) * 0.16) * cols)
    c = Math.min(cols - 1, Math.max(0, c))
    // le grain roule tant que la pente est trop raide
    for (let k = 0; k < 40; k++) {
      const l = c > 0 ? hgt[c - 1] : Infinity
      const rr = c < cols - 1 ? hgt[c + 1] : Infinity
      if (hgt[c] - l > 1 && l <= rr) c--
      else if (hgt[c] - rr > 1) c++
      else break
    }
    if (hgt[c] * G >= H - 8) continue
    out.push({ x: c * G, y: H - (hgt[c] + 1) * G, col: colors.length ? colors[Math.floor(r() * colors.length)] : '#c8ae82', d: r() })
    hgt[c]++
  }
  return out
}

export default function SandPile() {
  const cvs = useRef(null)
  const box = useRef(null)
  const shown = useRef(0)
  const visible = useRef(false)
  const [count, setCount] = useState(0)
  const { prefs } = useMemory()

  useEffect(() => {
    let raf = 0
    let anim = null
    const calm = () => prefs.calm || matchMedia('(prefers-reduced-motion: reduce)').matches

    const render = (now = performance.now()) => {
      raf = 0
      const c = cvs.current
      if (!c || !box.current) return
      const w = box.current.clientWidth
      const dpr = Math.min(2, devicePixelRatio || 1)
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = H * dpr; c.style.width = w + 'px'; c.style.height = H + 'px' }
      const { damage, colors } = sand.get()
      const n = Math.round(Math.min(1, damage) * MAX * (w / 1240))
      const grains = settle(n, w, colors)
      setCount(grains.length)
      const ctx = c.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, H)
      // les nouveaux grains tombent du haut quand la dune est à l'écran
      if (!anim && grains.length > shown.current && visible.current && !calm()) {
        anim = { from: shown.current, start: now }
      }
      let busy = false
      grains.forEach((g, i) => {
        let y = g.y
        if (anim && i >= anim.from) {
          const k = Math.min(1, Math.max(0, (now - anim.start - g.d * 900) / 700))
          if (k < 1) busy = true
          y = -10 + (g.y + 10) * (k * k)
          if (k === 0) return
        }
        ctx.fillStyle = g.col
        ctx.fillRect(g.x, y, G, G)
      })
      if (busy) raf = requestAnimationFrame(render)
      else { anim = null; if (visible.current || calm()) shown.current = grains.length }
    }

    const on = () => { if (!raf) raf = requestAnimationFrame(render) }
    const unsub = sand.subscribe(() => { if (visible.current) on() })
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; if (e.isIntersecting) on() })
    if (box.current) io.observe(box.current)
    addEventListener('resize', on)
    on()
    return () => { unsub(); io.disconnect(); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [prefs.calm])

  return (
    <div className="sandpile" ref={box}>
      <canvas ref={cvs} aria-hidden="true" />
      <p className="sandpile-l">
        {count
          ? `Le sable de 2006 a voyagé jusqu'ici : ${count.toLocaleString('fr-FR')} grains de la gravure reposent au bout du temps.`
          : "Le sable de la gravure de 2006 finira ici. Remontez tout en haut et faites-la s'effriter."}
      </p>
    </div>
  )
}
