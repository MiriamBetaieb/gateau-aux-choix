import { useEffect, useMemo, useRef, useState } from 'react'
import { useMemory } from '../memory.jsx'
import { newShoe, total, isBJ, basic, bustChance, dealerBustChance, BOTS } from '../blackjack.js'
import { sfx } from '../sound.js'

const BETS = [1, 5, 10, 25]
const sleep = ms => new Promise(r => setTimeout(r, ms))
const pct = x => Math.round(x * 100) + ' %'

function Card({ card, hidden, i }) {
  return (
    <div className={'card' + (hidden ? ' down' : '')} style={{ '--i': i, '--c': card.suit.c }}
      aria-label={hidden ? 'Carte cachée' : `${card.rank} de ${card.suit.name}`} role="img">
      <div className="card-in">
        <div className="card-face">
          <span className="cr">{card.rank}</span>
          <span className="cs">{card.suit.s}</span>
          <span className="cy">{card.piece.y}</span>
        </div>
        <div className="card-back" aria-hidden="true"><span>2046</span></div>
      </div>
    </div>
  )
}

const RESULT = { win: 'Gagne', bj: 'Blackjack !', push: 'Égalité', lose: 'Perd' }

export default function Blackjack() {
  const { chips, setChips, prefs, toast } = useMemory()
  const shoe = useRef(newShoe())
  const g = useRef(null)
  const alive = useRef(true)
  const [, render] = useState(0)
  const [bet, setBet] = useState(5)
  const [log, setLog] = useState("Choisissez votre mise, puis distribuez. Ada et Turing jouent à la même table.")
  const bots = useRef(BOTS.map(b => ({ ...b, chips: 50 })))
  const refresh = () => render(n => n + 1)

  useEffect(() => () => { alive.current = false }, [])

  const calm = () => prefs.calm || matchMedia('(prefers-reduced-motion: reduce)').matches
  const D = () => (calm() ? 60 : 560)
  const draw = () => {
    if (shoe.current.length < 15) { shoe.current = newShoe(); toast('Nouveau sabot : les cartes sont mélangées.') }
    if (prefs.sound) sfx.tick()
    return shoe.current.pop()
  }

  const game = g.current
  const you = game?.seats.find(s => s.id === 'you')
  const up = game?.dealer.hand[0]

  // Ce que l'IA voit : le sabot + la carte cachée du croupier
  const unknown = useMemo(() => (game ? [...shoe.current, ...(game.dealer.hidden ? [game.dealer.hand[1]] : [])] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game?.v])
  const advice = useMemo(() => {
    if (!game || game.phase !== 'you' || !you) return null
    const b = basic(you.hand, up)
    return { ...b, bust: bustChance(you.hand, unknown), dealer: dealerBustChance(up, unknown) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game?.v])

  const bump = () => { g.current.v++; refresh() }

  async function botTurn(seat) {
    const s = g.current.seats.find(x => x.id === seat)
    g.current.turn = seat
    bump()
    await sleep(D())
    while (alive.current && s.status === 'playing' && s.play(s.hand, g.current.dealer.hand[0])) {
      s.hand.push(draw())
      if (total(s.hand).t > 21) s.status = 'bust'
      bump()
      await sleep(D())
    }
    if (s.status === 'playing') s.status = 'stand'
    setLog(`${s.name} ${s.status === 'bust' ? 'saute avec ' + total(s.hand).t : s.status === 'bj' ? 'a un blackjack' : 'reste à ' + total(s.hand).t}.`)
    bump()
    await sleep(D())
  }

  async function dealerTurn() {
    const d = g.current.dealer
    g.current.turn = 'dealer'
    d.hidden = false
    if (prefs.sound) sfx.chip()
    setLog('Le croupier retourne sa carte cachée…')
    bump()
    await sleep(D() * 1.4)
    const anyLive = g.current.seats.some(s => s.status === 'stand' || s.status === 'bj')
    while (alive.current && anyLive && total(d.hand).t < 17) {
      d.hand.push(draw())
      bump()
      await sleep(D())
    }
    settle()
  }

  function settle() {
    const G = g.current
    const dt = total(G.dealer.hand).t
    const dbj = isBJ(G.dealer.hand)
    let yourGain = 0
    G.seats.forEach(s => {
      const t = total(s.hand).t
      let r
      if (s.status === 'bust') r = 'lose'
      else if (s.status === 'bj' && !dbj) r = 'bj'
      else if (dbj) r = s.status === 'bj' ? 'push' : 'lose'
      else if (dt > 21 || t > dt) r = 'win'
      else if (t === dt) r = 'push'
      else r = 'lose'
      s.result = r
      s.gain = r === 'bj' ? Math.floor(s.bet * 1.5) : r === 'win' ? s.bet : r === 'lose' ? -s.bet : 0
      if (s.id === 'you') yourGain = s.gain
      else s.chips = Math.max(0, s.chips + s.gain)
    })
    setChips(c => Math.max(0, c + yourGain))
    G.phase = 'done'
    G.turn = null
    const winners = G.seats.filter(s => s.gain > 0).map(s => (s.id === 'you' ? 'vous' : s.name))
    setLog(`Croupier : ${dbj ? 'blackjack' : dt > 21 ? 'saute avec ' + dt : dt}. ${winners.length ? 'Gagnant' + (winners.length > 1 ? 's' : '') + ' : ' + winners.join(', ') + '.' : 'La maison gagne cette main.'}`)
    if (prefs.sound) (yourGain > 0 ? sfx.win : yourGain < 0 ? sfx.lose : sfx.chip)()
    bump()
  }

  async function deal() {
    if (chips < bet) { toast('Pas assez de jetons : explorez le musée pour en gagner.'); return }
    bots.current.forEach(b => { if (b.chips < b.bet) b.chips = 50 })
    const seats = [
      { ...bots.current[0], hand: [], status: 'playing', bet: bots.current[0].bet, result: null, gain: 0 },
      { id: 'you', name: 'Vous', style: 'Humain', hand: [], status: 'playing', bet },
      { ...bots.current[1], hand: [], status: 'playing', bet: bots.current[1].bet, result: null, gain: 0 },
    ]
    // les IA gardent leurs piles de jetons entre les mains
    seats[0] = Object.assign(bots.current[0], seats[0])
    seats[2] = Object.assign(bots.current[1], seats[2])
    g.current = { v: 0, phase: 'deal', turn: null, seats, dealer: { hand: [], hidden: true } }
    setLog('Distribution…')
    refresh()
    for (let r = 0; r < 2; r++) {
      for (const s of seats) { s.hand.push(draw()); bump(); await sleep(D() * 0.5) }
      g.current.dealer.hand.push(draw()); bump(); await sleep(D() * 0.5)
    }
    seats.forEach(s => { if (isBJ(s.hand)) s.status = 'bj' })
    if (isBJ(g.current.dealer.hand)) { g.current.dealer.hidden = false; settle(); return }
    g.current.phase = 'bots'
    await botTurn('ada')
    if (!alive.current) return
    const me = g.current.seats.find(s => s.id === 'you')
    if (me.status === 'bj') { await turingThenDealer(); return }
    g.current.phase = 'you'
    g.current.turn = 'you'
    setLog('À vous : tirer, rester ou doubler ?')
    bump()
  }

  async function turingThenDealer() {
    g.current.phase = 'bots'
    await botTurn('turing')
    if (alive.current) await dealerTurn()
  }

  function hit(double = false) {
    const me = g.current.seats.find(s => s.id === 'you')
    if (double) {
      if (chips < me.bet * 2) { toast('Pas assez de jetons pour doubler.'); return }
      me.bet *= 2
    }
    me.hand.push(draw())
    const t = total(me.hand).t
    if (t > 21) { me.status = 'bust'; setLog(`Vous sautez avec ${t}.`) }
    else if (double || t === 21) me.status = 'stand'
    bump()
    if (me.status !== 'playing') turingThenDealer()
  }

  function stand() {
    const me = g.current.seats.find(s => s.id === 'you')
    me.status = 'stand'
    setLog(`Vous restez à ${total(me.hand).t}.`)
    bump()
    turingThenDealer()
  }

  const busy = game && game.phase !== 'done' && game.phase !== 'you'
  const best = you && game.phase === 'done' ? [...you.hand].sort((a, b) => b.v - a.v)[0] : null
  const dTotal = game ? (game.dealer.hidden ? total([game.dealer.hand[0]].filter(Boolean)).t : total(game.dealer.hand).t) : 0
  const label = { ada: 'IA prudente · stratégie de base', turing: 'IA audacieuse · tire sous 18', you: 'Vous' }

  return (
    <div className="bj">
      <div className="bj-table hud-frame" data-hud="TABLE HOLOGRAPHIQUE · BLACKJACK">
        <div className="bj-dealer">
          <p className="seat-n">Croupier <small>IA Lumen · reste sur 17</small></p>
          <div className="hand">{game?.dealer.hand.map((c, i) => <Card key={c.id} card={c} i={i} hidden={i === 1 && game.dealer.hidden} />)}</div>
          {game && <p className="seat-t">{game.dealer.hidden ? `${dTotal} + ?` : dTotal}</p>}
        </div>
        <div className="bj-arc" aria-hidden="true">LE CROUPIER TIRE JUSQU'À 16 · RESTE SUR 17 · BLACKJACK PAIE 3 CONTRE 2</div>
        <div className="seats">
          {(game ? game.seats : [
            { ...bots.current[0], hand: [] }, { id: 'you', name: 'Vous', hand: [], bet }, { ...bots.current[1], hand: [] },
          ]).map(s => {
            const t = total(s.hand).t
            return (
              <div key={s.id} className={'seat' + (s.id === 'you' ? ' me' : '') + (game?.turn === s.id ? ' turn' : '') + (s.result ? ' r-' + s.result : '')}>
                <p className="seat-n">{s.name} <small>{label[s.id]}</small></p>
                <div className="hand">{s.hand.map((c, i) => <Card key={c.id} card={c} i={i} />)}</div>
                <p className="seat-t">
                  {s.hand.length ? (s.status === 'bust' ? `${t} · saute` : s.status === 'bj' ? 'Blackjack' : t) : ' '}
                </p>
                <p className="seat-bet">
                  <span className="chip-dot" aria-hidden="true" /> Mise {s.id === 'you' ? (game ? s.bet : bet) : s.bet}
                  {s.id !== 'you' && <span className="seat-pile"> · pile {s.chips}</span>}
                </p>
                {s.result && <p className={'seat-r ' + s.result}>{RESULT[s.result]}{s.gain ? ` (${s.gain > 0 ? '+' : ''}${s.gain})` : ''}</p>}
              </div>
            )
          })}
        </div>
      </div>

      <div className="bj-side">
        <div className="table hud-frame bj-ctrl" data-hud="VOTRE MAIN · JETONS">
          <p className="purse-v" aria-live="polite"><strong>{chips}</strong> jetons de mémoire</p>
          {(!game || game.phase === 'done') ? (
            <>
              <fieldset className="bets">
                <legend>Votre mise</legend>
                <div className="bet-amt">
                  {BETS.map(b => <button key={b} aria-pressed={bet === b} onClick={() => setBet(b)} disabled={b > chips}>{b}</button>)}
                </div>
              </fieldset>
              <button className="btn spin" onClick={deal} disabled={chips < 1}>{game ? 'Nouvelle main' : 'Distribuer'} · mise {bet}</button>
            </>
          ) : (
            <div className="bj-acts">
              <button className="btn spin" onClick={() => hit()} disabled={busy}>Tirer</button>
              <button className="btn" onClick={stand} disabled={busy}>Rester</button>
              <button className="btn" onClick={() => hit(true)} disabled={busy || you?.hand.length !== 2 || chips < (you?.bet || 0) * 2}>Doubler</button>
            </div>
          )}
          <p className="bj-log" aria-live="polite">{log}</p>
        </div>

        <div className="croupier-say hud-frame" data-hud="IA LUMEN · CONSEIL">
          <p className="kicker">Lumen calcule pour vous</p>
          {advice ? (
            <>
              <p className="bj-advice">Je conseille : <strong>{{ hit: 'tirer', stand: 'rester', double: 'doubler' }[advice.a]}</strong>. {advice.why}</p>
              <div className="odds">
                <div><span>Risque de sauter si vous tirez</span><b>{pct(advice.bust)}</b><i style={{ width: pct(advice.bust) }} /></div>
                <div><span>Chance que le croupier saute</span><b>{pct(advice.dealer)}</b><i style={{ width: pct(advice.dealer) }} /></div>
              </div>
              <p className="bj-note">Calculé sur les {unknown.length} cartes encore inconnues (sabot et carte cachée), simulation de 600 mains pour le croupier.</p>
            </>
          ) : (
            <p>{game?.phase === 'done' ? 'Main terminée. Chaque carte est une pièce du musée : la couleur indique la salle, le petit chiffre l’année.' : 'Pendant votre tour, je calcule vos chances à partir des cartes qui restent dans le sabot.'}</p>
          )}
          {best && (
            <div className="bj-piece">
              <p>Votre carte maîtresse, le <strong>{best.rank} {best.suit.s}</strong>, renvoie à :</p>
              <p className="bj-piece-t">{best.piece.y} · {best.piece.t}</p>
              <button className="link" onClick={() => window.dispatchEvent(new CustomEvent('open-piece', { detail: best.piece.t }))}>Voir dans la salle {best.suit.name}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
