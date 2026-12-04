import GuestFrame from './GuestFrame.jsx'

// Salle 2030 : exposition invitée, le défi de cybersécurité « Ctrl Alt Tab »
// (plateforme d'investigation SOC « Opération Phantom »).
const URL = 'https://nuitdinfophantom.ai.studio/'

export default function CtrlAltTab() {
  return (
    <div className="namib cat" id="ctrl-alt-tab" aria-labelledby="cat-t">
      <div className="namib-txt">
        <p className="namib-k cat-k">Exposition invitée · 2030 · Cybersécurité</p>
        <h3 id="cat-t">Ctrl Alt Tab : Opération Phantom</h3>
        <p>En 2030, chaque objet est connecté, et chaque connexion est une porte. Les meilleures défenses ne sont plus des murs, mais des équipes qui savent enquêter vite, à plusieurs, souvent la nuit.</p>
        <p>Ce défi vous installe dans un centre de surveillance (SOC) pour une enquête en trois missions : rétro-ingénierie d'un programme, cryptanalyse RSA, et faille web de type SSTI (injection de modèle côté serveur).</p>
        <ul className="namib-keys cat-steps">
          <li><b>01</b> Rétro-ingénierie : comprendre un binaire suspect</li>
          <li><b>02</b> Cryptanalyse RSA : casser une clé trop faible</li>
          <li><b>03</b> SSTI : trouver la faille d'un site web</li>
        </ul>
        <p className="cat-note">Un terrain d'entraînement : on attaque uniquement ce que le défi met à disposition.</p>
      </div>
      <GuestFrame
        theme="cyber"
        embed={false}
        url={URL}
        title="Ctrl Alt Tab : Opération Phantom, plateforme d'investigation SOC"
        bar="SOC · Opération Phantom"
        status="3 missions · ALERTE ●"
        start="Lancer l'opération ↗"
        note="Pour des raisons de sécurité, la plateforme du SOC s'ouvre dans un onglet sécurisé à part. Revenez ici une fois l'enquête terminée."
        keyName="ctrl-alt-tab-2030"
        room="relier"
        art={
          <svg viewBox="0 0 160 80" aria-hidden="true" className="dune">
            <rect x="8" y="8" width="144" height="64" rx="8" fill="#05050f" stroke="#5ef2ff" strokeOpacity=".5" />
            <text x="20" y="30" fill="#5ef2ff" fontFamily="monospace" fontSize="11">$ ctrl+alt+tab</text>
            <text x="20" y="46" fill="#2fb488" fontFamily="monospace" fontSize="11">&gt; phantom: traqué</text>
            <text x="88" y="64" fill="#ff4d5e" fontFamily="monospace" fontSize="9">accès isolé</text>
            <rect x="20" y="54" width="8" height="10" fill="#f5c451" />
          </svg>
        }
      />
    </div>
  )
}
