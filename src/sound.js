// Petits sons de casino synthétisés avec la Web Audio API (aucun fichier à charger).
let ctx = null
const ac = () => {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function beep(freq, dur = 0.05, type = 'square', vol = 0.05, delay = 0) {
  const a = ac()
  if (!a) return
  const t = a.currentTime + delay
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

export const sfx = {
  tick: () => beep(1400, 0.025, 'square', 0.03),
  chip: () => { beep(2200, 0.04, 'triangle', 0.05); beep(2900, 0.05, 'triangle', 0.04, 0.03) },
  win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.18, 'triangle', 0.07, i * 0.1)),
  lose: () => [392, 330].forEach((f, i) => beep(f, 0.2, 'sine', 0.06, i * 0.14)),
  jackpot: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => beep(f, 0.15, 'square', 0.05, i * 0.08)),
}
