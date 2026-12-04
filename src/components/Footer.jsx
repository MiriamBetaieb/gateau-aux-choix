import SandPile from './SandPile.jsx'

export default function Footer() {
  return (
    <footer className="foot" data-era="2046">
      <div className="wrap foot-in">
        <div>
          <p className="foot-brand">Musée des Souvenirs du Futur</p>
          <p>Imaginé pendant la Nuit de l'Info 2026, pour transmettre, inspirer et donner envie de construire l'avenir.</p>
        </div>
        <nav aria-label="Pied de page">
          <a href="#frise">La frise</a>
          <a href="#salles">Les salles</a>
          <a href="#namib">Expédition Namib (2018)</a>
          <a href="#visite">Visite guidée</a>
          <a href="#iot">Laboratoire IoT (2026)</a>
          <a href="#ctrl-alt-tab">Ctrl Alt Tab (2030)</a>
          <a href="#billets">Billetterie</a>
          <a href="#roulette">Roulette du Futur</a>
          <a href="#pitch">Pitch vidéo</a>
          <a href="https://www.nuitdelinfo.com/">Nuit de l'Info</a>
        </nav>
      </div>
      <p className="wrap foot-small">Les événements après 2026 sont imaginaires. Les autres sont réels.</p>
      <SandPile />
    </footer>
  )
}
