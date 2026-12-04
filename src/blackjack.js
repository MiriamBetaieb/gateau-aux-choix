// Moteur de blackjack + IA (stratégie de base, probabilités calculées sur le sabot restant).
import { timeline } from './data.js'

// Les quatre couleurs du jeu sont quatre salles du musée
export const SUITS = [
  { id: 'soigner', s: '♥', name: 'Soigner', c: '#e8637f' },
  { id: 'habiter', s: '♣', name: 'Habiter', c: '#2fb488' },
  { id: 'relier', s: '♦', name: 'Relier', c: '#e6b04a' },
  { id: 'explorer', s: '♠', name: 'Explorer', c: '#6f8cf0' },
]
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

const valueOf = r => (r === 'A' ? 11 : ['J', 'Q', 'K'].includes(r) ? 10 : +r)

export function newShoe(decks = 2) {
  const cards = []
  let n = 0
  for (let d = 0; d < decks; d++) {
    for (const suit of SUITS) {
      const pieces = timeline.filter(e => e.room === suit.id)
      RANKS.forEach((rank, i) => {
        cards.push({ id: n++, rank, suit, v: valueOf(rank), piece: pieces[i % pieces.length] })
      })
    }
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

export function total(hand) {
  let t = 0
  let aces = 0
  for (const c of hand) { t += c.v; if (c.rank === 'A') aces++ }
  while (t > 21 && aces) { t -= 10; aces-- }
  return { t, soft: aces > 0 && t <= 21 }
}

export const isBJ = hand => hand.length === 2 && total(hand).t === 21

// Stratégie de base simplifiée (sabot multi-jeux, le croupier reste sur 17 souple)
export function basic(hand, up) {
  const { t, soft } = total(hand)
  const d = up.v === 11 ? 11 : up.v
  if (soft) {
    if (t <= 17) return { a: 'hit', why: `Total souple de ${t} : l'As peut redevenir 1, tirer ne fait jamais sauter.` }
    if (t === 18) return d >= 9 ? { a: 'hit', why: `18 souple contre un ${up.rank} fort du croupier : on tente d'améliorer.` } : { a: 'stand', why: `18 souple suffit contre un ${up.rank}.` }
    return { a: 'stand', why: `${t} souple : excellente main.` }
  }
  if (t <= 11) return { a: hand.length === 2 && (t === 11 || (t === 10 && d <= 9)) ? 'double' : 'hit', why: `Avec ${t}, impossible de dépasser 21 en tirant une carte.` }
  if (t === 12) return d >= 4 && d <= 6 ? { a: 'stand', why: `12 contre un ${up.rank} faible : laissons le croupier prendre le risque de sauter.` } : { a: 'hit', why: `12 contre un ${up.rank} : le risque de sauter reste modéré.` }
  if (t <= 16) return d <= 6 ? { a: 'stand', why: `${t} contre un ${up.rank} : le croupier a de bonnes chances de sauter.` } : { a: 'hit', why: `${t} contre un ${up.rank} fort : rester perdrait trop souvent.` }
  return { a: 'stand', why: `${t} : main solide, on s'arrête.` }
}

// Probabilité de sauter en tirant, calculée sur les cartes encore inconnues
// (le sabot + la carte cachée du croupier, que personne ne connaît).
export function bustChance(hand, unknown) {
  if (!unknown.length) return 0
  let bust = 0
  for (const c of unknown) if (total([...hand, c]).t > 21) bust++
  return bust / unknown.length
}

// Chance que le croupier saute, estimée par simulation (Monte-Carlo) sur les cartes inconnues
export function dealerBustChance(up, unknown, runs = 600) {
  if (unknown.length < 6) return 0.28
  let bust = 0
  for (let k = 0; k < runs; k++) {
    const pool = unknown.slice()
    const hand = [up]
    while (total(hand).t < 17 && pool.length) {
      const i = Math.floor(Math.random() * pool.length)
      hand.push(pool[i])
      pool[i] = pool[pool.length - 1]
      pool.pop()
    }
    if (total(hand).t > 21) bust++
  }
  return bust / runs
}

// Les deux joueurs IA à la table
export const BOTS = [
  { id: 'ada', name: 'Ada', style: 'IA prudente', bet: 5, play: (hand, up) => basic(hand, up).a === 'hit' || basic(hand, up).a === 'double' },
  { id: 'turing', name: 'Turing', style: 'IA audacieuse', bet: 10, play: hand => total(hand).t < 18 },
]
