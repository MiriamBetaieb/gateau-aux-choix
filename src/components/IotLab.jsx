import GuestFrame from './GuestFrame.jsx'

// Salle 2026 : exposition invitée, un projet d'objets connectés (IoT) de l'équipe Ctrl Alt Tab.
const URL = 'https://ctrl-alt-tab.netlify.app/'

export default function IotLab() {
  return (
    <div className="namib iot" id="iot" aria-labelledby="iot-t">
      <div className="namib-txt">
        <p className="namib-k iot-k">Exposition invitée · 2026 · Objets connectés</p>
        <h3 id="iot-t">Le laboratoire IoT de Ctrl Alt Tab</h3>
        <p>En 2026, les capteurs sont partout : dans nos maisons, nos villes, nos champs. L'Internet des objets relie ces petites machines entre elles pour mesurer, alerter et agir, souvent sans qu'on les remarque.</p>
        <p>Ce projet de l'équipe Ctrl Alt Tab montre ce que ces objets connectés peuvent faire aujourd'hui. Ouvrez l'écran pour l'explorer en direct, au présent, avant que 2046 n'en fasse un souvenir.</p>
        <ul className="namib-keys iot-steps">
          <li><b>Capter</b> : des mesures du monde réel</li>
          <li><b>Relier</b> : des objets qui se parlent</li>
          <li><b>Agir</b> : des décisions automatiques</li>
        </ul>
      </div>
      <GuestFrame
        theme="iot-frame"
        url={URL}
        title="Projet IoT de l'équipe Ctrl Alt Tab"
        bar="Laboratoire IoT · 2026"
        status="EN DIRECT ●"
        start="Ouvrir le laboratoire"
        note="Le projet se charge dans l'écran. Si rien ne s'affiche, ouvrez-le dans un nouvel onglet."
        keyName="iot-2026"
        room="relier"
        art={
          <svg viewBox="0 0 160 80" aria-hidden="true" className="dune">
            <g stroke="#e6b04a" strokeWidth="2" opacity=".8"><line x1="80" y1="40" x2="30" y2="18" /><line x1="80" y1="40" x2="130" y2="18" /><line x1="80" y1="40" x2="40" y2="66" /><line x1="80" y1="40" x2="124" y2="64" /></g>
            <circle cx="80" cy="40" r="12" fill="#3b4590" stroke="#fff" strokeWidth="2" />
            {[[30, 18], [130, 18], [40, 66], [124, 64]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="#fff" stroke="#3b4590" strokeWidth="2" />)}
            <circle cx="80" cy="40" r="4" fill="#ffd23f" />
          </svg>
        }
      />
    </div>
  )
}
