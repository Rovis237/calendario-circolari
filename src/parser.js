// Regole ed espressioni regolari: nessuna AI
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre']

const pad = (n) => String(n).padStart(2, '0')

function trovaDate(riga, annoBase) {
  const re = new RegExp(`\\b(\\d{1,2})(?:°|º)?(?:\\s*[/.-]\\s*(\\d{1,2})\\s*[/.-]\\s*(\\d{4}|\\d{2})\\b|\\s+(${MESI.join('|')})(?:\\s+(\\d{4}))?)`, 'gi')
  return [...riga.matchAll(re)].flatMap(([, g, mNum, aNum, mNome, aNome]) => {
    const mese = mNum ? Number(mNum) : MESI.indexOf(mNome.toLowerCase()) + 1
    let anno = Number(aNum || aNome || annoBase)
    if (anno < 100) anno += 2000
    const data = new Date(anno, mese - 1, Number(g))
    if (data.getMonth() !== mese - 1) return [] // data inesistente
    return [`${anno}-${pad(mese)}-${pad(g)}`]
  })
}

function trovaOra(riga) {
  const m = riga.match(/\b(?:ore|alle|dalle)\s+(?:ore\s+)?([01]?\d|2[0-3])(?:[:.,]([0-5]\d))?/i)
  return m ? `${pad(m[1])}:${m[2] || '00'}` : ''
}

export function analizza(testo) {
  const righe = testo.split('\n').map((r) => r.trim()).filter(Boolean)
  const numero = testo.match(/circolare\s*(?:interna\s*)?(?:n\.?|nr\.?|numero)?\s*[°º]?\s*(\d+)/i)?.[1] || ''
  const oggetto = testo.match(/oggetto\s*:\s*(.+)/i)?.[1].trim() || ''
  const destinatari = righe.filter((r) => /^(a|ai|agli|alle|al)\s+(tutt|docent|student|alunn|genitor|famigli|personale|class|prof)/i.test(r)).join(', ')

  // la riga "Rimini, 15/12/2026" è la data di pubblicazione, non un evento
  const pubblicazione = righe.find((r) => /^rimini\b/i.test(r)) || ''
  const annoBase = trovaDate(pubblicazione, new Date().getFullYear())[0]?.slice(0, 4) || new Date().getFullYear()
  const mesePub = Number(trovaDate(pubblicazione, annoBase)[0]?.slice(5, 7) || 0)

  const eventi = []
  for (const riga of righe) {
    if (riga === pubblicazione || /d\.?\s?lgs|d\.?p\.?r|decreto|legge/i.test(riga)) continue
    for (let data of trovaDate(riga, annoBase)) {
      // circolare di dicembre che cita gennaio senza anno: è l'anno dopo
      if (!/\d{4}|\d[/.-]\d{1,2}[/.-]\d/.test(riga) && Number(data.slice(5, 7)) < mesePub - 3) {
        data = `${Number(data.slice(0, 4)) + 1}${data.slice(4)}`
      }
      const ora = trovaOra(riga)
      if (!eventi.some((e) => e.data === data && e.ora === ora)) {
        eventi.push({ titolo: oggetto || riga.slice(0, 80), data, ora, frase: riga })
      }
    }
  }
  return { numero, oggetto, destinatari, eventi }
}
