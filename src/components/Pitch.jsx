import { useState } from 'react'
import { PITCH } from '../data.js'

// Salle de projection finale : le pitch vidéo de l'équipe (défi « 180 secondes »).
export default function Pitch() {
  const [copied, setCopied] = useState(false)
  const ready = !!PITCH.url

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PITCH.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* copie refusée par le navigateur */ }
  }

  return (
    <section className="band pitch" id="pitch" data-era="2046" aria-labelledby="pitch-t">
      <div className="wrap pitch-in">
        <a className="pitch-screen" href={ready ? PITCH.url : undefined} target="_blank" rel="noopener noreferrer" aria-hidden="true" tabIndex={-1}>
          <div className="pitch-beam" />
          <div className="pitch-play"><span /></div>
          <p className="pitch-time">{PITCH.duration}</p>
        </a>
        <div className="pitch-txt">
          <p className="kicker">Salle de projection · Fin de la visite</p>
          <h2 id="pitch-t">Notre pitch en 180 secondes</h2>
          <p>{PITCH.description}</p>
          <dl className="pitch-meta">
            <div><dt>Durée</dt><dd>{PITCH.duration}</dd></div>
            <div><dt>Format</dt><dd>{PITCH.format}</dd></div>
            <div><dt>Défi</dt><dd>Pitch · Nuit de l'Info 2026</dd></div>
          </dl>
          <div className="pitch-act">
            {ready ? (
              <>
                <a className="btn spin" href={PITCH.url} target="_blank" rel="noopener noreferrer">Regarder le pitch ↗</a>
                <button className="btn" onClick={copy}>{copied ? 'Lien copié' : 'Copier le lien'}</button>
              </>
            ) : (
              <span className="btn spin pitch-soon" aria-disabled="true">Vidéo bientôt en ligne</span>
            )}
          </div>
          {ready && <p className="pitch-url">{PITCH.url}</p>}
        </div>
      </div>
    </section>
  )
}
