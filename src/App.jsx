import { useEffect, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import itLocale from '@fullcalendar/core/locales/it'
import { leggiFile } from './leggi'
import { analizza } from './parser'

const carica = () => {
  try { return JSON.parse(localStorage.getItem('eventi')) || [] } catch { return [] }
}

// a chi è rivolto l'evento, in base ai destinatari della circolare
const perChi = (testo) => {
  const docenti = /docent|prof/i.test(testo)
  const studenti = /student|alunn/i.test(testo)
  if (docenti === studenti) return 'tutti'
  return docenti ? 'docenti' : 'studenti'
}

export default function App() {
  const [filtro, setFiltro] = useState('tutti')
  const [eventi, setEventi] = useState(carica)
  const [bozza, setBozza] = useState(null)
  const [messaggio, setMessaggio] = useState('')
  const calendario = useRef(null)

  useEffect(() => localStorage.setItem('eventi', JSON.stringify(eventi)), [eventi])

  async function scegli(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setMessaggio('Lettura in corso...')
    try {
      const testo = await leggiFile(file)
      const dati = analizza(testo)
      setBozza({ ...dati, eventi: dati.eventi.map((ev) => {
        const daFrase = perChi(ev.frase)
        return { ...ev, per: daFrase !== 'tutti' ? daFrase : perChi(dati.destinatari) }
      }) })
      setMessaggio(!testo.trim() ? 'Il file non contiene testo (forse è una scansione).'
        : dati.eventi.length ? '' : 'Nessuna data trovata: aggiungila a mano.')
    } catch {
      setMessaggio('Non riesco a leggere il file. Usa un PDF o un DOCX.')
    }
  }

  const nuovo = { titolo: '', data: '', ora: '', per: 'tutti' }
  const manuale = () => setBozza({ numero: '', oggetto: '', destinatari: '', eventi: [nuovo] })
  const modifica = (i, campo, valore) =>
    setBozza({ ...bozza, eventi: bozza.eventi.map((ev, j) => (j === i ? { ...ev, [campo]: valore } : ev)) })

  function salva(e) {
    e.preventDefault()
    setEventi([...eventi, ...bozza.eventi.map((ev) => ({
      id: crypto.randomUUID(),
      title: bozza.numero ? `Circ. ${bozza.numero}: ${ev.titolo}` : ev.titolo,
      per: ev.per,
      dettagli: [
        `Per: ${ev.per}`,
        bozza.numero ? `Circ. ${bozza.numero}: ${ev.titolo}` : ev.titolo,
        `Data: ${ev.data.split('-').reverse().join('/')}${ev.ora ? ` alle ${ev.ora}` : ''}`,
        bozza.destinatari && `Destinatari: ${bozza.destinatari}`,
        ev.frase && `\n${ev.frase}`,
      ].filter(Boolean).join('\n'),
      start: ev.ora ? `${ev.data}T${ev.ora}` : ev.data,
    }))])
    setBozza(null)
    calendario.current.getApi().gotoDate(bozza.eventi[0].data)
    setMessaggio('Eventi salvati nel calendario.')
  }

  return (
    <main>
      <header>
        <h1>Calendario Circolari</h1>
        <p>Istituto "Belluzzi da Vinci"</p>
      </header>

      <div className="azioni">
        <label className="pulsante">Carica circolare
          <input type="file" accept=".pdf,.docx" onChange={scegli} hidden />
        </label>
        <button onClick={manuale}>Aggiungi impegno</button>
      </div>
      <p role="status">{messaggio}</p>

      {bozza && (
        <form onSubmit={salva}>
          <h2>Controlla i dati</h2>
          {bozza.destinatari && <p>Destinatari: {bozza.destinatari}</p>}
          {bozza.eventi.map((ev, i) => (
            <div className="riga" key={i}>
              <input aria-label="Titolo" placeholder="Titolo" required value={ev.titolo} onChange={(e) => modifica(i, 'titolo', e.target.value)} />
              <input aria-label="Data" type="date" required value={ev.data} onChange={(e) => modifica(i, 'data', e.target.value)} />
              <input aria-label="Ora" type="time" value={ev.ora} onChange={(e) => modifica(i, 'ora', e.target.value)} />
              <select aria-label="Rivolto a" value={ev.per} onChange={(e) => modifica(i, 'per', e.target.value)}>
                <option value="tutti">Tutti</option>
                <option value="docenti">Docenti</option>
                <option value="studenti">Studenti</option>
              </select>
              <button type="button" onClick={() => setBozza({ ...bozza, eventi: bozza.eventi.filter((_, j) => j !== i) })}>Togli</button>
            </div>
          ))}
          <button type="button" onClick={() => setBozza({ ...bozza, eventi: [...bozza.eventi, nuovo] })}>Aggiungi data</button>
          <button type="submit" disabled={!bozza.eventi.length}>Salva nel calendario</button>
          <button type="button" onClick={() => setBozza(null)}>Annulla</button>
        </form>
      )}

      <div className="azioni filtri" role="group" aria-label="Filtra gli eventi">
        {['tutti', 'docenti', 'studenti'].map((v) => (
          <button key={v} aria-pressed={filtro === v} onClick={() => setFiltro(v)}>
            {v[0].toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      <FullCalendar
        ref={calendario}
        plugins={[dayGridPlugin, timeGridPlugin]}
        initialView="dayGridMonth"
        locale={itLocale}
        height="auto"
        headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
        events={eventi.filter((ev) => filtro === 'tutti' || ev.per === filtro)}
        eventDisplay="block"
        dayMaxEvents={3}
        firstDay={1}
        eventDidMount={({ el, event }) => { el.title = event.extendedProps.dettagli || event.title }}
        eventClick={({ event }) => {
          if (confirm(`${event.extendedProps.dettagli || event.title}\n\nVuoi eliminare questo evento?`)) {
            setEventi(eventi.filter((ev) => ev.id !== event.id))
          }
        }}
      />
    </main>
  )
}
