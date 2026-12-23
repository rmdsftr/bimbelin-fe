import type { SiswaStatus } from './types'

export type JenjangFilter = string
export type StatusFilter = SiswaStatus | 'semua'

const JENJANG_TONES: Record<string, 'success' | 'info' | 'primary'> = {
  SD: 'success',
  SMP: 'info',
  SMA: 'primary',
}

export const jenjangTone = (jenjang: string) => JENJANG_TONES[jenjang] ?? 'neutral'

export const statusLabel: Record<SiswaStatus, string> = {
  aktif: 'Aktif',
  nonaktif: 'Nonaktif',
}

export const jenjangFilterOptions: { value: JenjangFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'SD', label: 'SD' },
  { value: 'SMP', label: 'SMP' },
  { value: 'SMA', label: 'SMA' },
]

export const statusFilterOptions: { value: StatusFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'aktif', label: statusLabel.aktif },
  { value: 'nonaktif', label: statusLabel.nonaktif },
]
