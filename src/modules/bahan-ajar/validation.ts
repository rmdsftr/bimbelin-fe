import type { JenjangInput, MapelInput, MateriInput } from './types'

export type JenjangErrors = Partial<Record<keyof JenjangInput, string>>
export type MapelErrors = Partial<Record<keyof MapelInput, string>>
export type MateriErrors = Partial<Record<'topik' | 'jenjang' | 'mapelId' | 'tujuan', string>>

export function validateJenjang(input: JenjangInput): JenjangErrors {
  const errors: JenjangErrors = {}
  if (!input.jenjang.trim()) errors.jenjang = 'Nama jenjang wajib diisi'
  if (input.defaultDurasi && Number(input.defaultDurasi) < 1) errors.defaultDurasi = 'Durasi minimal 1 menit'
  return errors
}

export function validateMapel(input: MapelInput): MapelErrors {
  const errors: MapelErrors = {}
  if (!input.nama.trim()) errors.nama = 'Nama mata pelajaran wajib diisi'
  return errors
}

export function validateMateri(input: MateriInput): MateriErrors {
  const errors: MateriErrors = {}
  if (!input.topik.trim()) errors.topik = 'Topik wajib diisi'
  if (!input.jenjang) errors.jenjang = 'Jenjang wajib dipilih'
  if (!input.mapelId) errors.mapelId = 'Mata pelajaran wajib dipilih'
  return errors
}

export const hasErrors = (errors: Record<string, string | undefined>) =>
  Object.values(errors).some(Boolean)
