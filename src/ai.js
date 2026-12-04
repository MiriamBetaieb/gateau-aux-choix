// IA embarquée de la Roulette du Futur — rien ne quitte le navigateur.
//
// 1. Un « bandit manchot » (multi-armed bandit) bayésien : chaque salle est un
//    bras de machine à sous, avec une loi Beta(α, β) qui mesure à quel point
//    le visiteur l'apprécie. Les tailles des cases de la roue = ces croyances.
// 2. Un recommandeur de contenu TF-IDF : il choisit, dans la salle tirée,
//    la pièce la plus proche de ce que le visiteur a déjà aimé, et explique pourquoi.

import { timeline, rooms } from './data.js'

// ---------- Bandit bayésien ----------

export const FLOOR = 0.08 // chaque salle garde au moins 8 % : on laisse toujours une place à la surprise

export function priors(views = {}, feedback = {}) {
  return rooms.map(r => {
    const f = feedback[r.id] || { up: 0, down: 0 }
    const v = views[r.id] || 0
    return { id: r.id, a: 1 + 0.5 * v + 2 * f.up, b: 1 + 2 * f.down }
  })
}

// Probabilités affichées sur la roue : moyenne a posteriori, avec un plancher.
export function wheelProbs(arms, fair = false) {
  if (fair) return arms.map(() => 1 / arms.length)
  const means = arms.map(x => x.a / (x.a + x.b))
  const sum = means.reduce((s, m) => s + m, 0)
  const raw = means.map(m => m / sum)
  const k = 1 - FLOOR * arms.length
  return raw.map(p => FLOOR + k * p)
}

// Confiance : plus la loi Beta est resserrée, plus l'IA est sûre d'elle.
export function confidence({ a, b }) {
  const n = a + b
  const sd = Math.sqrt((a * b) / (n * n * (n + 1)))
  return Math.max(0, Math.min(1, 1 - sd / 0.29))
}

export function pick(probs, rnd = Math.random) {
  let r = rnd()
  for (let i = 0; i < probs.length; i++) {
    r -= probs[i]
    if (r <= 0) return i
  }
  return probs.length - 1
}

// ---------- Recommandeur TF-IDF ----------

const STOP = new Set('alors aussi avec avoir celle celui cette comme dans depuis donc elle elles encore entre fait faire leur leurs mais même moins monde nous plus pour quand quelques sans sont sous tout tous toute toutes très une vous être était chaque premier première première deux trois après avant presque autre autres plusieurs'.split(' '))

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const tokens = s => norm(s).split(/[^a-z]+/).filter(w => w.length > 3 && !STOP.has(w))

const docs = timeline.map(e => tokens(e.t + ' ' + e.t + ' ' + e.d)) // le titre compte double
const df = new Map()
docs.forEach(d => new Set(d).forEach(w => df.set(w, (df.get(w) || 0) + 1)))
const idf = w => Math.log((docs.length + 1) / ((df.get(w) || 0) + 1)) + 1

const vectors = docs.map(d => {
  const v = new Map()
  d.forEach(w => v.set(w, (v.get(w) || 0) + 1))
  let n = 0
  v.forEach((tf, w) => { const x = tf * idf(w); v.set(w, x); n += x * x })
  n = Math.sqrt(n) || 1
  v.forEach((x, w) => v.set(w, x / n))
  return v
})

const indexOf = t => timeline.findIndex(e => e.t === t)

// Profil du visiteur = somme des vecteurs des pièces vues (×1) et aimées (×2)
function profile(seenTitles, liked) {
  const p = new Map()
  const add = (t, w) => {
    const i = indexOf(t)
    if (i < 0) return
    vectors[i].forEach((x, k) => p.set(k, (p.get(k) || 0) + w * x))
  }
  seenTitles.forEach(t => add(t, 1))
  liked.forEach(t => add(t, 2))
  return p
}

export function recommend(roomId, { seenTitles = [], liked = [], shown = [] }) {
  const p = profile(seenTitles, liked)
  const pool = timeline.map((e, i) => ({ e, i })).filter(x => x.e.room === roomId)
  const fresh = pool.filter(x => !shown.includes(x.e.t))
  const cands = fresh.length ? fresh : pool
  let best = null
  for (const c of cands) {
    let score = 0
    const shared = []
    vectors[c.i].forEach((x, w) => {
      const y = p.get(w)
      if (y) { score += x * y; shared.push([w, x * y]) }
    })
    score += Math.random() * 0.02 // départage les égalités
    if (!best || score > best.score) best = { ...c, score, shared }
  }
  const words = best.shared.sort((a, b) => b[1] - a[1]).slice(0, 3).map(s => s[0])
  // La pièce aimée ou vue qui ressemble le plus à la recommandation
  let twin = null
  let twinScore = 0
  for (const t of [...liked, ...seenTitles]) {
    const j = indexOf(t)
    if (j < 0 || j === best.i) continue
    let s = 0
    vectors[best.i].forEach((x, w) => { const y = vectors[j].get(w); if (y) s += x * y })
    if (s > twinScore) { twinScore = s; twin = t }
  }
  return { item: best.e, words, twin: twinScore > 0.05 ? twin : null, score: best.score }
}

// ---------- Conseil de la croupière ----------

export function advice(arms, probs, chips) {
  const names = Object.fromEntries(rooms.map(r => [r.id, r.name]))
  const order = probs.map((p, i) => ({ p, i })).sort((x, y) => y.p - x.p)
  const fav = order[0]
  const long = order[order.length - 1]
  const conf = confidence(arms[fav.i])
  const pct = x => Math.round(x * 100)
  if (arms.every(x => x.a + x.b <= 2.5)) {
    return `Je ne vous connais pas encore : toutes les salles ont presque la même chance. Explorez le musée, chaque découverte m'apprend ce qui vous plaît et vous rapporte 3 jetons.`
  }
  const lines = [
    `D'après votre visite, la salle ${names[arms[fav.i].id]} vous attire le plus : elle occupe ${pct(fav.p)} % de la roue (je suis sûre de moi à ${pct(conf)} %).`,
    `Parier dessus est prudent, mais rapporte peu : ×${payout(fav.p)}. ${names[arms[long.i].id]} est le pari audacieux : ${pct(long.p)} % de chances, gain ×${payout(long.p)}.`,
  ]
  if (chips < 5) lines.push(`Il vous reste peu de jetons : un tour gratuit (mise à 0) suffit pour recevoir une recommandation.`)
  return lines.join(' ')
}

// Gain équitable : l'inverse de la probabilité. Pas de « maison » qui gagne toujours.
export const payout = p => Math.max(1.1, Math.round((1 / p) * 10) / 10)
