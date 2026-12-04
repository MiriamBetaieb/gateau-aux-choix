import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Timeline from './components/Timeline.jsx'
import Rooms from './components/Rooms.jsx'
import Tour from './components/Tour.jsx'
import Ephemeral from './components/Ephemeral.jsx'
import Curiosities from './components/Curiosities.jsx'
import Tickets from './components/Tickets.jsx'
import Roulette from './components/Roulette.jsx'
import Pitch from './components/Pitch.jsx'
import Footer from './components/Footer.jsx'
import AccessPanel from './components/AccessPanel.jsx'
import Extras from './components/Extras.jsx'

// Le défilement fait voyager dans le temps : de 2006 (haut) à 2046 (bas).
function useEra() {
  const [year, setYear] = useState(2006)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0
      const y = Math.round(2006 + 40 * p)
      setYear(y)
      const r = document.documentElement
      r.style.setProperty('--p', p.toFixed(3))
      r.dataset.era = y < 2015 ? 'vintage' : y < 2030 ? 'modern' : 'future'
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
  return year
}

export default function App() {
  const year = useEra()
  return (
    <>
      <a className="skip" href="#contenu">Aller au contenu</a>
      <Header year={year} />
      <main id="contenu">
        <Hero />
        <Timeline />
        <Rooms />
        <Tour />
        <Ephemeral />
        <Curiosities />
        <Tickets />
        <Roulette />
        <Pitch />
      </main>
      <Footer />
      <AccessPanel />
      <Extras />
    </>
  )
}
