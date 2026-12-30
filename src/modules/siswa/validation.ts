import { EMAIL_PATTERN, validateNickname } from '@/shared/lib/form'
import type { SiswaInput, SiswaTarifInput } from './types'

export type SiswaErrors = Partial<Record<keyof SiswaInput, string>>

export function validateSiswa(input: SiswaInput): SiswaErrors {
  const errors: SiswaErrors = { nickname: validateNickname(input.nickname) }
  const kelas = input.kelas.trim()
  const nisn = input.nisn.trim()
  const noHp = input.noHpWali.trim()
  const email = input.emailWali.trim()

  if (!input.nama.trim()) errors.nama = 'Nama siswa wajib diisi'
  if (!input.jenjangId) errors.jenjangId = 'Jenjang wajib dipilih'
  if (!/^\d+$/.test(kelas) || Number(kelas) < 1 || Number(kelas) > 12) errors.kelas = 'Kelas harus antara 1 dan 12'
  if (!input.sekolah.trim()) errors.sekolah = 'Sekolah wajib diisi'
  if (nisn && !/^\d{10}$/.test(nisn)) errors.nisn = 'NISN harus 10 digit angka'
  if (noHp && !/^\+?\d+$/.test(noHp)) errors.noHpWali = 'No. HP wali hanya boleh berisi angka, boleh diawali +'
  if (email && !EMAIL_PATTERN.test(email)) errors.emailWali = 'Format email wali tidak valid'

  return errors
}

export type SiswaTarifErrors = Partial<Record<'mapelId' | 'tarif' | 'catatan', string>>

export const CATATAN_TARIF_MAX = 255

export function validateSiswaTarif(input: SiswaTarifInput): SiswaTarifErrors {
  const errors: SiswaTarifErrors = {}
  if (!input.mapelId) errors.mapelId = 'Mapel wajib dipilih'
  if (!input.tarif) errors.tarif = 'Tarif wajib diisi'
  if (input.catatan.trim().length > CATATAN_TARIF_MAX) errors.catatan = 'Catatan maksimal 255 karakter'
  return errors
}

export type SiswaTutorErrors = { tutor?: string }

export const validateSiswaTutor = (tutorIds: string[]): SiswaTutorErrors =>
  tutorIds.length ? {} : { tutor: 'Tutor wajib dipilih' }

export const hasErrors = (errors: Record<string, string | undefined>) => Object.values(errors).some(Boolean)
