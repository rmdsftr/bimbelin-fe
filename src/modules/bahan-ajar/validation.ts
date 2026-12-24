import type { JenjangInput, MapelInput, MateriInput, TutorMapelInput } from './types'

export type JenjangErrors = Partial<Record<keyof JenjangInput, string>>
export type MapelErrors = Partial<Record<keyof MapelInput, string>>
export type MateriErrors = Partial<Record<'topik' | 'jenjang' | 'mapelId' | 'tujuan', string>>
export type TutorMapelErrors = Partial<Record<'mapelId' | 'tutor', string>>

export function validateJenjang(input: JenjangInput): JenjangErrors {
  const errors: JenjangErrors = {}
  if (!input.jenjang.trim()) errors.jenjang = 'Nama jenjang wajib diisi'
  if (input.defaultDurasi && Number(input.defaultDurasi) < 1) errors.defaultDurasi = 'Durasi minimal 1 menit'
  const bersamaan = 'Kelas minimal dan kelas maksimal harus diisi bersamaan'
  if (input.kelasMin && !input.kelasMax) errors.kelasMax = bersamaan
  else if (!input.kelasMin && input.kelasMax) errors.kelasMin = bersamaan
  else if (input.kelasMin && Number(input.kelasMin) > Number(input.kelasMax))
    errors.kelasMax = 'Kelas minimal tidak boleh lebih besar dari kelas maksimal'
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

const MAX_TUTOR_PER_SUBMIT = 100

export function validateTutorMapel(input: TutorMapelInput): TutorMapelErrors {
  const errors: TutorMapelErrors = {}
  if (!input.mapelId) errors.mapelId = 'Mapel wajib dipilih'
  if (input.tutorIds.length === 0) errors.tutor = 'Daftar pengajar tidak boleh kosong'
  else if (input.tutorIds.length > MAX_TUTOR_PER_SUBMIT) errors.tutor = 'Maksimal 100 pengajar sekali tambah'
  return errors
}

export const hasErrors = (errors: Record<string, string | undefined>) =>
  Object.values(errors).some(Boolean)
