import { useMemory } from '../memory.jsx'
import SandPlate from './SandPlate.jsx'

// Une galerie vue de face : une arche « 2046 » et cinq socles,
// un par salle. Les objets s'estompent quand la mémoire baisse.
function Gallery() {
  const plinths = [
    { x: 40, h: 90, obj: 'dna', c: '#ff6b5a' },
    { x: 150, h: 125, obj: 'leaf', c: '#2fbf71' },
    { x: 260, h: 160, obj: 'globe', c: '#ffd23f' },
    { x: 370, h: 125, obj: 'rocket', c: '#8fb3ff' },
    { x: 480, h: 90, obj: 'book', c: '#e59cff' },
  ]
  const draw = (o, c) => {
    switch (o) {
      case 'dna': return <g stroke={c} strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M30 0 C 0 20, 60 40, 30 60 S 0 100, 30 120" /><path d="M30 0 C 60 20, 0 40, 30 60 S 60 100, 30 120" opacity=".6" />
        {[15, 45, 75, 105].map(y => <line key={y} x1="16" x2="44" y1={y} y2={y} strokeWidth="3" />)}</g>
      case 'leaf': return <g><path d="M30 120 V 50" stroke="#e9ecff" strokeWidth="4" /><path d="M30 70 C -5 60, 0 15, 30 0 C 60 15, 65 60, 30 70Z" fill={c} /><path d="M30 68 V 10" stroke="#0e2a8a" strokeWidth="2" opacity=".4" /></g>
      case 'globe': return <g><circle cx="30" cy="60" r="44" fill={c} /><path d="M-6 50 A 44 44 0 0 0 66 70" fill="#0e2a8a" opacity=".18" />
        <ellipse cx="30" cy="60" rx="66" ry="16" fill="none" stroke="#fff" strokeWidth="3" transform="rotate(-18 30 60)" /><circle cx="-26" cy="74" r="6" fill="#fff" /></g>
      case 'rocket': return <g><path d="M30 0 C 50 20, 50 70, 44 96 H 16 C 10 70, 10 20, 30 0Z" fill="#f4f6ff" /><circle cx="30" cy="44" r="9" fill={c} />
        <path d="M16 80 L 2 104 L 16 98Z M44 80 L 58 104 L 44 98Z" fill={c} /><path d="M22 100 Q 30 128 38 100Z" fill="var(--sun)" /></g>
      default: return <g><path d="M0 40 L 30 52 L 60 40 V 110 L 30 122 L 0 110Z" fill={c} /><path d="M30 52 V 122" stroke="#0e2a8a" strokeWidth="2" opacity=".35" />
        <path d="M8 56 L 24 62 M8 70 L 24 76 M36 62 L 52 56 M36 76 L 52 70" stroke="#fff" strokeWidth="2" opacity=".7" /></g>
    }
  }
  return (
    <svg className="gallery" viewBox="0 -50 600 510" role="img" aria-label="Une galerie de musée : cinq socles portent un brin d'ADN, une feuille, la Terre, une fusée et un livre, sous une arche marquée 2046.">
      <defs>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a5c3a" /><stop offset="1" stopColor="#3b2a1a" /></linearGradient>
        <radialGradient id="spot" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#c99a4a" stopOpacity=".35" /><stop offset="1" stopColor="#c99a4a" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M120 400 V 150 A 180 180 0 0 1 480 150 V 400" fill="none" stroke="#6b5236" strokeOpacity=".3" strokeWidth="22" />
      <text x="300" y="48" textAnchor="middle" className="arch-y">2046</text>
      <rect x="0" y="400" width="600" height="60" fill="url(#floor)" />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={i * 22 - 20} y1="460" x2={i * 22 + 10} y2="400" stroke="#efe1c2" strokeOpacity=".18" />)}
      {plinths.map((p, i) => (
        <g key={p.obj}>
          <path d={`M${p.x - 10} 0 L ${p.x + 70} 0 L ${p.x + 100} ${400 - p.h} L ${p.x - 40} ${400 - p.h}Z`} fill="url(#spot)" />
          <ellipse cx={p.x + 30} cy="404" rx="56" ry="7" fill="#000" opacity=".25" />
          <rect x={p.x - 8} y={400 - p.h} width="76" height={p.h} fill="#efe1c2" stroke="#3b2a1a" strokeWidth="1.5" />
          <rect x={p.x + 46} y={400 - p.h} width="22" height={p.h} fill="#c8ae82" stroke="#3b2a1a" strokeWidth="1.5" />
          <rect x={p.x - 12} y={400 - p.h - 8} width="84" height="10" fill="#f6eedb" stroke="#3b2a1a" strokeWidth="1.5" />
          <g className="mem float" style={{ animationDelay: `${i * -1.3}s` }} transform={`translate(${p.x} ${400 - p.h - 140})`}>{draw(p.obj, p.c)}</g>
        </g>
      ))}
    </svg>
  )
}

export default function Hero() {
  const { memory, revive, prefs } = useMemory()
  const low = !prefs.freeze && memory < 40
  return (
    <section className="hero band" id="top" data-era="2006">
      <div className="hero-in">
        <div className="hero-txt">
          <p className="kicker vint">Fondé en l'an 2006 · Nuit de l'Info, 20<sup>e</sup> édition</p>
          <h1>Le musée des réussites de l'Humanité, rapporté de 2046.</h1>
          <p className="lede">Une IA obscure nous a projetés vingt ans en avant. Nous en sommes revenus avec quarante années de découvertes, d'inventions et d'aventures humaines. Nos souvenirs s'effacent : ce musée les garde pour vous.</p>
          <div className="cta">
            <a className="btn sun" href="#visite">Commencer la visite</a>
            <a className="btn ghost" href="#billets">Entrée gratuite</a>
          </div>
          <p className="scroll-hint">Faites défiler : le musée traverse le temps, de 2006 jusqu'en 2046.</p>
          <p className={'fade-note' + (low ? ' warn' : '')} aria-live="polite">
            {low ? 'Vos souvenirs du futur pâlissent. ' : "Plus vous explorez, plus les souvenirs reviennent. "}
            <button className="link" onClick={() => revive(25, 'hero')}>Raviver la mémoire</button>
          </p>
        </div>
        <SandPlate>
          <div className="engraving">
            <Gallery />
            <p className="plate">Planche I. — La galerie des réussites, telle qu'on se la figurait en 2006.</p>
          </div>
        </SandPlate>
      </div>
    </section>
  )
}
