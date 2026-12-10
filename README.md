# Calendario Circolari - Istituto "Belluzzi da Vinci"

Web app (PWA) per gestire e consultare le circolari scolastiche e gli impegni di docenti e studenti.

**Autore:** Emanuele Rovis - classe 5I

## Obiettivo
Raccogliere in un unico calendario le circolari pubblicate su Argo e gli impegni comunicati via mail.
L'app funziona senza usare servizi di intelligenza artificiale.

## Tecnologie previste
- React + Vite (interfaccia)
- vite-plugin-pwa (installazione come app)
- Supabase (database, login, file)
- FullCalendar (calendario)
- pdf.js, mammoth, Tesseract.js (lettura dei documenti)
- Vercel (pubblicazione)

## Come avviare il progetto
```bash
npm install
npm run dev
```

## Documentazione
- [Analisi dei requisiti](docs/analisi.md)

## Stato
- [x] Repository e progetto di base
- [ ] Pubblicazione su Vercel
- [ ] Calendario
- [ ] Login e database
- [ ] Lettura delle circolari
- [ ] PWA
