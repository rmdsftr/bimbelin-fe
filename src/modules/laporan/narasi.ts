import type { JSONContent } from '@tiptap/core'

export type PotonganNarasi = {
  teks: string
  tebal: boolean
}

const TEBAL = /\*\*(\S|\S[^\n]*?\S)\*\*/g

export const toPotongan = (teks: string): PotonganNarasi[] => {
  const potongan: PotonganNarasi[] = []
  let akhir = 0
  for (const cocok of teks.matchAll(TEBAL)) {
    if (cocok.index > akhir) potongan.push({ teks: teks.slice(akhir, cocok.index), tebal: false })
    potongan.push({ teks: cocok[1], tebal: true })
    akhir = cocok.index + cocok[0].length
  }
  if (akhir < teks.length) potongan.push({ teks: teks.slice(akhir), tebal: false })
  return potongan
}

export const toNarasiBerjalan = (teks: string) => {
  const isi = teks.replace(/\s*\*+\s*$/, (ekor) => ekor.replace(/\*+\s*$/, ''))
  const barisAkhir = isi.slice(isi.lastIndexOf('\n') + 1)
  return barisAkhir.split('**').length % 2 === 0 ? `${isi.trimEnd()}**` : isi
}

const toIsiBaris = (baris: string): JSONContent[] =>
  toPotongan(baris).map(({ teks, tebal }) => ({
    type: 'text',
    text: teks,
    ...(tebal && { marks: [{ type: 'bold' }] }),
  }))

export const toDokumen = (narasi: string): JSONContent => ({
  type: 'doc',
  content: narasi
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n\s*\n/)
    .map((paragraf) => ({
      type: 'paragraph',
      content: paragraf
        .split('\n')
        .flatMap((baris, index) => (index === 0 ? toIsiBaris(baris) : [{ type: 'hardBreak' }, ...toIsiBaris(baris)])),
    })),
})

const tandaiTebal = (teks: string) => {
  const isi = teks.trim()
  return isi ? teks.replace(isi, () => `**${isi}**`) : teks
}

const toTeks = ({ type, text = '', marks }: JSONContent) => {
  if (type === 'hardBreak') return '\n'
  return marks?.some((mark) => mark.type === 'bold') ? tandaiTebal(text) : text
}

export const toNarasi = (dokumen: JSONContent) =>
  (dokumen.content ?? [])
    .map((paragraf) => (paragraf.content ?? []).map(toTeks).join('').trim())
    .filter(Boolean)
    .join('\n\n')
