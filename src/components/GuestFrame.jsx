import { useEffect, useRef, useState } from 'react'
import { useMemory } from '../memory.jsx'

// Écran d'exposition invitée : charge un site externe dans une iframe, au clic,
// avec plein écran (entrée ET sortie) et un lien de secours vers un nouvel onglet.
export default function GuestFrame({ url, title, bar, status, start, note, art, keyName, room, theme = '', embed = true }) {
  const { revive } = useMemory()
  const frame = useRef(null)
  const [on, setOn] = useState(false)
  const [isFull, setIsFull] = useState(false)

  useEffect(() => {
    const sync = () => setIsFull(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const launch = () => { setOn(true); revive(10, keyName, room) }
  const full = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await frame.current?.requestFullscreen()
    } catch { /* plein écran refusé par le navigateur */ }
  }

  return (
    <div className={'tablet ' + theme} ref={frame}>
      <div className="tablet-bar">
        <span aria-hidden="true">{bar}</span>
        {isFull
          ? <button className="exit-full" onClick={full}>Quitter le plein écran ✕</button>
          : <span aria-hidden="true">{status}</span>}
      </div>
      <div className="tablet-screen">
        {!embed ? (
          // Le site refuse d'être affiché dans une autre page : on l'ouvre dans un nouvel onglet
          <a className="tablet-start" href={url} target="_blank" rel="noopener noreferrer" onClick={() => revive(10, keyName, room)}>
            {art}
            <span className="ts-t">{start}</span>
            <span className="ts-s">{note}</span>
          </a>
        ) : on ? (
          <iframe
            src={url}
            title={title}
            loading="lazy"
            allow="fullscreen; autoplay; clipboard-write"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock allow-modals"
          />
        ) : (
          <button className="tablet-start" onClick={launch}>
            {art}
            <span className="ts-t">{start}</span>
            <span className="ts-s">{note}</span>
          </button>
        )}
      </div>
      <div className="tablet-foot">
        <a href={url} target="_blank" rel="noopener noreferrer">Ouvrir dans un nouvel onglet</a>
        {embed && on && <button className="link" onClick={full}>{isFull ? 'Quitter le plein écran' : 'Plein écran'}</button>}
      </div>
    </div>
  )
}
