import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import mammoth from 'mammoth'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export async function leggiFile(file) {
  const buffer = await file.arrayBuffer()
  if (file.name.toLowerCase().endsWith('.docx')) {
    return (await mammoth.extractRawText({ arrayBuffer: buffer })).value
  }
  const pdf = await pdfjs.getDocument({ data: buffer }).promise
  let testo = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const { items } = await (await pdf.getPage(i)).getTextContent()
    testo += items.map((t) => t.str + (t.hasEOL ? '\n' : '')).join('') + '\n'
  }
  return testo
}
