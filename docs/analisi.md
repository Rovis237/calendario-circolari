# Analisi dei requisiti e progettazione preliminare

## 1. Problema
Le circolari sono pubblicate in PDF su Argo e gli impegni di docenti e alunni arrivano via Gmail.
Le informazioni sono sparse, quindi è facile perdere date e scadenze.

## 2. Obiettivo
Una web app (PWA), da integrare nel portale scolastico, con un calendario unico di circolari e impegni.

## 3. Utenti

| Ruolo | Cosa può fare |
|---|---|
| Amministratore / segreteria | carica circolari, gestisce utenti ed eventi |
| Docente | consulta, inserisce impegni, carica documenti |
| Studente | consulta gli eventi che lo riguardano |

## 4. Requisiti funzionali
- RF1: login con ruoli
- RF2: caricamento di circolari in PDF, DOCX, PNG o JPG
- RF3: estrazione di numero, oggetto, data, ora e destinatari
- RF4: controllo e correzione dei dati prima del salvataggio
- RF5: calendario con viste mese, settimana e giorno
- RF6: inserimento manuale di impegni
- RF7: ricerca e filtri per classe, tipo e periodo
- RF8: apertura della circolare originale dall'evento

## 5. Requisiti non funzionali
- PWA installabile e usabile da smartphone
- Nessun uso di AI nel funzionamento
- Accesso protetto e rispetto della privacy (GDPR)
- Pubblicazione su Vercel e codice su GitHub

## 6. Limiti della prima versione
- Le circolari vengono scaricate da Argo e caricate a mano nell'app
- Gli impegni ricevuti via Gmail vengono inseriti a mano

## 7. Tecnologie

| Parte | Tecnologia |
|---|---|
| Interfaccia | React + Vite |
| PWA | vite-plugin-pwa |
| Database, login, file | Supabase |
| Calendario | FullCalendar |
| Lettura PDF / DOCX / immagini | pdf.js / mammoth / Tesseract.js |
| Estrazione dati | regole ed espressioni regolari |
| Pubblicazione | Vercel |

## 8. Flusso principale
File caricato -> estrazione del testo -> regole (data, oggetto...) -> conferma dell'utente -> database -> calendario

## 9. Database (prima versione)
- **utenti**: id, nome, email, ruolo, classe
- **circolari**: id, numero, oggetto, data_pubblicazione, file_url, testo
- **eventi**: id, titolo, inizio, fine, luogo, destinatari, circolare_id, creato_da

## 10. Schermate
Login, calendario, dettaglio evento, caricamento circolare, nuovo impegno.
