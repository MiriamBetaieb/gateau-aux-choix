import { useEffect, useRef } from 'react'
import { useMemory } from '../memory.jsx'
import { sand } from '../sandStore.js'

// La gravure de 2006 s'effrite en sable quand on descend : les grains se détachent
// du haut vers le bas et coulent. En remontant, l'image se reforme… mais pas tout à fait :
// des grains restent perdus (petits trous) et un tas de sable reste au pied de la planche.

const CELL = 4 // taille d'un grain, en pixels CSS
const EXTRA = 520 // hauteur sous la planche où le sable peut couler

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Dessine la planche (papier, cadre, gravure SVG, légende) dans un canvas hors écran
async function rasterize(src) {
  const box = src.getBoundingClientRect()
  const w = Math.round(box.width)
  const h = Math.round(box.height)
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const c = document.createElement('canvas')
  c.width = w * dpr
  c.height = h * dpr
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.scale(dpr, dpr)
  const cs = getComputedStyle(src)
  ctx.fillStyle = cs.backgroundColor
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = cs.borderTopColor
  ctx.lineWidth = 1
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1)
  ctx.strokeRect(6.5, 6.5, w - 13, h - 13)

  const svg = src.querySelector('svg')
  if (svg) {
    const r = svg.getBoundingClientRect()
    const clone = svg.cloneNode(true)
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('width', r.width)
    clone.setAttribute('height', r.height)
    clone.querySelectorAll('.arch-y').forEach(t => {
      t.setAttribute('font-family', 'Playfair Display, Georgia, serif')
      t.setAttribute('font-style', 'italic')
      t.setAttribute('font-size', '60')
      t.setAttribute('fill', '#8a2b1d')
    })
    const sun = getComputedStyle(document.documentElement).getPropertyValue('--sun').trim() || '#ffd23f'
    const xml = new XMLSerializer().serializeToString(clone).replaceAll('var(--sun)', sun)
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
    await img.decode()
    ctx.save()
    try { ctx.filter = getComputedStyle(svg).filter || 'none' } catch { /* filtre non pris en charge */ }
    ctx.drawImage(img, r.left - box.left, r.top - box.top, r.width, r.height)
    ctx.restore()
  }

  const cap = src.querySelector('.plate')
  if (cap) {
    const r = cap.getBoundingClientRect()
    const ps = getComputedStyle(cap)
    ctx.font = `${ps.fontStyle} ${ps.fontWeight} ${ps.fontSize} ${ps.fontFamily}`
    ctx.fillStyle = ps.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    // découpe simple en lignes, comme le navigateur
    const words = cap.textContent.split(' ')
    const lines = []
    let line = ''
    for (const wd of words) {
      const test = line ? line + ' ' + wd : wd
      if (ctx.measureText(test).width > r.width && line) { lines.push(line); line = wd } else line = test
    }
    lines.push(line)
    const lh = parseFloat(ps.lineHeight) || parseFloat(ps.fontSize) * 1.5
    const top = r.top - box.top + (r.height - lh * lines.length) / 2 + lh / 2
    lines.forEach((l, i) => ctx.fillText(l, r.left - box.left + r.width / 2, top + i * lh))
  }
  return { canvas: c, w, h, dpr, ctx }
}

function buildGrains({ ctx, w, h, dpr }) {
  const data = ctx.getImageData(0, 0, w * dpr, h * dpr).data // peut échouer : géré par l'appelant
  const r = rng(2006)
  const grains = []
  for (let y = 0; y < h; y += CELL) {
    for (let x = 0; x < w; x += CELL) {
      const px = Math.min(w * dpr - 1, Math.round((x + CELL / 2) * dpr))
      const py = Math.min(h * dpr - 1, Math.round((y + CELL / 2) * dpr))
      const k = (py * w * dpr + px) * 4
      if (data[k + 3] < 10) continue
      // couleur quantifiée pour grouper les grains par teinte (dessin plus rapide)
      const q = v => Math.min(255, Math.round(v / 12) * 12)
      const noise = r()
      grains.push({
        x, y,
        col: `rgb(${q(data[k])},${q(data[k + 1])},${q(data[k + 2])})`,
        // le haut part en premier, avec du bruit pour un front irrégulier
        th: 0.04 + (y / h) * 0.55 + noise * 0.28,
        fall: 380 + r() * 460,
        drift: (r() - 0.5) * 18,
        wob: r() * 6.28,
        lost: r(), // les grains « perdus » ne reviendront pas
      })
    }
  }
  grains.sort((a, b) => (a.col < b.col ? -1 : a.col > b.col ? 1 : 0))
  return grains
}

export default function SandPlate({ children }) {
  const wrap = useRef(null)
  const src = useRef(null)
  const cvs = useRef(null)
  const state = useRef({ ready: false, damage: 0, last: -1 })
  const { prefs } = useMemory()

  useEffect(() => {
    let raf = 0
    let alive = true
    const S = state.current
    const calm = () => prefs.calm || matchMedia('(prefers-reduced-motion: reduce)').matches

    const progress = () => {
      const hero = wrap.current?.closest('section')
      if (!hero) return 0
      const rect = hero.getBoundingClientRect()
      return Math.min(1, Math.max(0, -rect.top / (rect.height * 0.6)))
    }

    const draw = () => {
      raf = 0
      if (!S.ready || !cvs.current) return
      const t = calm() ? 0 : progress()
      S.damage = Math.max(S.damage, t)
      if (S.damage - (S.pub || 0) > 0.004) { S.pub = S.damage; sand.set({ damage: S.damage }) }
      const dmg = S.damage
      const key = t.toFixed(4) + '|' + dmg.toFixed(3)
      if (key === S.last) return
      S.last = key
      const showSand = t > 0 || dmg > 0
      src.current.style.visibility = showSand ? 'hidden' : 'visible'
      cvs.current.style.visibility = showSand ? 'visible' : 'hidden'
      if (!showSand) return

      const { w, h, dpr, base, grains, pile } = S
      const ctx = cvs.current.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h + EXTRA)
      ctx.drawImage(base, 0, 0, w, h)

      // 1. on efface les grains partis (et ceux perdus pour toujours)
      const lostCut = dmg * 0.09
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      for (const g of grains) if (t > g.th || g.lost < lostCut) ctx.rect(g.x, g.y, CELL, CELL)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'

      // 2. le tas de sable laissé au pied de la planche
      if (dmg > 0.02 && t < 0.6) {
        const ph = 4 + dmg * 22
        ctx.globalAlpha = 1 - t / 0.6
        ctx.fillStyle = pile
        ctx.beginPath()
        ctx.moveTo(w * 0.08, h + 2)
        for (let i = 0; i <= 20; i++) {
          const x = w * 0.08 + (w * 0.84 * i) / 20
          const bump = Math.sin((i / 20) * Math.PI) * ph * (0.8 + 0.2 * Math.sin(i * 2.3))
          ctx.lineTo(x, h + 2 - bump)
        }
        ctx.lineTo(w * 0.92, h + 2)
        ctx.closePath()
        ctx.fill()
        ctx.globalAlpha = 1
      }

      // 3. les grains qui coulent
      let cur = ''
      for (const g of grains) {
        if (t <= g.th) continue
        const s = Math.min(1, (t - g.th) * 2.6)
        if (s >= 1) continue
        const y = g.y + (s * s * 0.65 + s * 0.35) * g.fall
        const x = g.x + g.drift * s + Math.sin(g.wob + s * 9) * 3 * s
        if (g.col !== cur) { ctx.fillStyle = g.col; cur = g.col }
        ctx.globalAlpha = 1 - s * s * 0.9
        ctx.fillRect(x, y, CELL * (1 - s * 0.45), CELL * (1 - s * 0.45))
      }
      ctx.globalAlpha = 1
    }

    const on = () => { if (!raf) raf = requestAnimationFrame(draw) }

    const build = async () => {
      if (!src.current || !cvs.current) return
      src.current.style.visibility = 'visible'
      try {
        await document.fonts?.ready
        const plate = src.current.firstElementChild || src.current
        const r = await rasterize(plate)
        if (!alive) return
        const grains = buildGrains(r)
        cvs.current.width = r.w * r.dpr
        cvs.current.height = (r.h + EXTRA) * r.dpr
        cvs.current.style.width = r.w + 'px'
        cvs.current.style.height = r.h + EXTRA + 'px'
        Object.assign(S, { ready: true, w: r.w, h: r.h, dpr: r.dpr, base: r.canvas, grains, pile: getComputedStyle(plate).borderTopColor.replace('rgb(', 'rgba(').replace(')', ', .35)'), last: -1 })
        sand.set({ colors: grains.filter((_, i) => i % 23 === 0).map(g => g.col) })
        on()
      } catch {
        S.ready = false // sans accès aux pixels : la gravure reste simplement intacte
      }
    }

    build()
    let rt = 0
    const resize = () => { clearTimeout(rt); rt = setTimeout(build, 200) }
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', resize)
    return () => {
      alive = false
      removeEventListener('scroll', on)
      removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
      clearTimeout(rt)
    }
  }, [prefs.calm])

  return (
    <div className="sand" ref={wrap}>
      <div ref={src}>{children}</div>
      <canvas className="sand-cvs" ref={cvs} aria-hidden="true" />
    </div>
  )
}
