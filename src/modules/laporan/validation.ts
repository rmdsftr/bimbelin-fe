import type { UbahLaporanInput } from './types'

export const NARASI_MAKS = 50000

export type NarasiErrors = { narasi?: string }

export const validateNarasi = (narasi: string): NarasiErrors => {
  const teks = narasi.trim()
  if (!teks) return { narasi: 'Narasi wajib diisi' }
  if (teks.length > NARASI_MAKS) return { narasi: `Narasi maksimal ${NARASI_MAKS} karakter` }
  return {}
}

export type UbahLaporanErrors = NarasiErrors & {
  periodeMulai?: string
  periodeSelesai?: string
}

export const validateUbahLaporan = (input: UbahLaporanInput): UbahLaporanErrors => {
  const errors: UbahLaporanErrors = { ...validateNarasi(input.narasi) }
  if (!input.periodeMulai) errors.periodeMulai = 'Periode mulai wajib diisi'
  if (!input.periodeSelesai) errors.periodeSelesai = 'Periode selesai wajib diisi'
  if (input.periodeMulai && input.periodeSelesai && input.periodeMulai > input.periodeSelesai)
    errors.periodeMulai = 'Periode mulai tidak boleh setelah periode selesai'
  return errors
}

export const hasErrors = (errors: Record<string, string | undefined>) => Object.values(errors).some(Boolean)
