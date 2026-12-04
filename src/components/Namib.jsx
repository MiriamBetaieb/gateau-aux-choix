import GuestFrame from './GuestFrame.jsx'

// Salle 2018 : exposition invitée consacrée au sujet de la Nuit de l'Info 2018,
// « L'assistance numérique d'un explorateur en conditions extrêmes » (Stéphane Lévin, désert du Namib).
const URL = 'https://eijifromjumia.github.io/Pingu-in-the-Namib/'

export default function Namib() {
  return (
    <div className="namib" id="namib" aria-labelledby="namib-t">
      <div className="namib-txt">
        <p className="namib-k">Exposition invitée · Nuit de l'Info 2018</p>
        <h3 id="namib-t">Seul dans le Namib : l'explorateur et son cockpit numérique</h3>
        <p>En 2018, la Nuit de l'Info demandait d'imaginer l'assistance numérique de Stéphane Lévin, explorateur scientifique préparant 121 jours en solitaire dans le désert du Namib : sol à +70 °C, un robot-mule QrX16 qui le suit, un petit robot CH2019 qui guette les serpents autour du camp.</p>
        <p>Le sujet : un tableau de bord simple comme un smartphone, des check-lists avant chaque sortie, et une surveillance de sa vigilance envoyée au QG. Le projet exposé ici le revisite sous forme de jeu : guidez Pingu dans le désert… construit à partir des éléments mêmes de la page.</p>
        <ul className="namib-keys">
          <li><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> ou ZQSD : se déplacer</li>
          <li><kbd>Espace</kbd> : prendre ou poser un élément</li>
          <li><kbd>E</kbd> : utiliser · <kbd>U</kbd> : annuler · <kbd>R</kbd> : recommencer</li>
          <li><kbd>I</kbd> : tablette de terrain · <kbd>Échap</kbd> : journal</li>
        </ul>
      </div>
      <GuestFrame
        url={URL}
        title="Le pingouin prend la page ! Jeu de la Nuit de l'Info, expédition Namib"
        bar="Cockpit · Namib"
        status="QrX16 ● · CH2019 ● · 47 °C"
        start="Lancer l'expédition"
        note="Le jeu se charge dans la tablette. Cliquez dedans pour jouer au clavier."
        keyName="namib-2018"
        room="relier"
        art={
          <svg viewBox="0 0 120 70" aria-hidden="true" className="dune">
            <circle cx="92" cy="18" r="10" fill="#e6b04a" />
            <path d="M0 58 Q30 30 60 50 T120 44 V70 H0Z" fill="#d9a25f" />
            <path d="M0 66 Q40 46 80 60 T120 58 V70 H0Z" fill="#b97f44" />
            <g transform="translate(46 34)"><ellipse cx="6" cy="10" rx="6" ry="8" fill="#1d2152" /><ellipse cx="6" cy="12" rx="3.6" ry="5.4" fill="#fff" /><path d="M4 6 L8 6 L6 9Z" fill="#e6b04a" /></g>
          </svg>
        }
      />
    </div>
  )
}
