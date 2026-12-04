import { useState } from 'react'

const kinds = ['Visite libre', 'Visite guidée avec Lumen', 'Visite en audiodescription', 'Visite en langue des signes (LSF)']

const code = () => 'SF-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-2046'

export default function Tickets() {
  const [form, setForm] = useState({ name: '', date: '', people: 1, kind: kinds[0], access: false })
  const [ticket, setTicket] = useState(null)
  const [err, setErr] = useState('')
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const submit = e => {
    e.preventDefault()
    if (!form.name.trim()) return setErr('Indiquez un nom pour le billet.')
    if (!form.date) return setErr('Choisissez une date de visite.')
    setErr('')
    setTicket({ ...form, code: code() })
  }

  const day = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <section data-era="2042" className="band billets" id="billets" aria-labelledby="billets-t">
      <div className="wrap billets-in">
        <div>
          <h2 id="billets-t">Entrée libre, pour tout le monde</h2>
          <p>Le musée est gratuit, accessible en fauteuil, et propose des visites en audiodescription et en langue des signes. Réservez simplement pour que nous puissions vous accueillir.</p>
          <ul className="facts">
            <li><strong>Gratuit</strong> pour toutes et tous, sans condition</li>
            <li><strong>Accessible</strong> : rampes, boucles magnétiques, cartels en braille</li>
            <li><strong>Ouvert</strong> du mardi au dimanche, de 10 h à 22 h</li>
          </ul>
        </div>

        {ticket ? (
          <div className="ticket" role="status">
            <p className="ticket-k">Billet gratuit · Souvenirs du Futur</p>
            <p className="ticket-n">{ticket.name}</p>
            <p>{ticket.kind}, {ticket.people} personne{ticket.people > 1 ? 's' : ''}</p>
            <p>{day(ticket.date)}</p>
            {ticket.access && <p>Accueil adapté prévu à l'entrée.</p>}
            <p className="ticket-c">{ticket.code}</p>
            <button className="btn" onClick={() => setTicket(null)}>Réserver un autre billet</button>
            <p className="note">Démonstration : aucune réservation réelle n'est enregistrée.</p>
          </div>
        ) : (
          <form className="form" onSubmit={submit} noValidate>
            <label htmlFor="t-name">Nom</label>
            <input id="t-name" value={form.name} onChange={set('name')} autoComplete="name" />
            <div className="row2">
              <div>
                <label htmlFor="t-date">Date</label>
                <input id="t-date" type="date" value={form.date} onChange={set('date')} />
              </div>
              <div>
                <label htmlFor="t-n">Personnes</label>
                <input id="t-n" type="number" min="1" max="12" value={form.people} onChange={set('people')} />
              </div>
            </div>
            <label htmlFor="t-kind">Type de visite</label>
            <select id="t-kind" value={form.kind} onChange={set('kind')}>
              {kinds.map(k => <option key={k}>{k}</option>)}
            </select>
            <label className="check"><input type="checkbox" checked={form.access} onChange={set('access')} /> J'ai besoin d'un accueil adapté</label>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn sun" type="submit">Obtenir mon billet gratuit</button>
          </form>
        )}
      </div>
    </section>
  )
}
