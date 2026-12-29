import type { Materi } from '@/modules/bahan-ajar'

const MAKS_MIRIP = 5
const KATA_UMUM = new Set(['dan', 'atau', 'dari', 'untuk', 'dengan', 'pada', 'dalam', 'yang'])

export const rapikanTopik = (topik: string) => topik.trim().replace(/\s+/g, ' ')

const toKunci = (topik: string) => rapikanTopik(topik).toLowerCase()

export const samaTopik = (a: string, b: string) => toKunci(a) === toKunci(b)

export const cocokMateri = (materi: Materi, keyword: string) =>
  [materi.topik, materi.deskripsi].some((teks) => toKunci(teks).includes(toKunci(keyword)))

const toKata = (teks: string) =>
  toKunci(teks)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((kata) => kata.length >= 3 && !KATA_UMUM.has(kata))

const hitungBeda = (a: string, b: string) => {
  let baris = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const berikutnya = [i]
    for (let j = 1; j <= b.length; j++) {
      const ganti = baris[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      berikutnya.push(Math.min(ganti, baris[j] + 1, berikutnya[j - 1] + 1))
    }
    baris = berikutnya
  }
  return baris[b.length]
}

const kataMirip = (a: string, b: string) => {
  if (a === b) return true
  const terpendek = Math.min(a.length, b.length)
  if (terpendek < 4) return false
  const batas = terpendek >= 8 ? 2 : 1
  return Math.abs(a.length - b.length) <= batas && hitungBeda(a, b) <= batas
}

export const cariMateriMirip = (daftar: Materi[], keyword: string) => {
  const dicari = toKata(keyword)
  return daftar
    .map((materi) => {
      const kata = toKata(materi.topik)
      const kena = dicari.filter((item) => kata.some((lain) => kataMirip(item, lain))).length
      return { materi, kena, sisa: kata.length - kena }
    })
    .filter(({ kena }) => kena > 0)
    .sort((a, b) => b.kena - a.kena || a.sisa - b.sisa)
    .slice(0, MAKS_MIRIP)
    .map(({ materi }) => materi)
}
