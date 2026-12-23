import type { MapelStatus } from './types'

const JENJANG_TONES: Record<string, 'success' | 'info' | 'primary'> = {
  SD: 'success',
  SMP: 'info',
  SMA: 'primary',
}

export const jenjangTone = (jenjang: string) => JENJANG_TONES[jenjang] ?? 'neutral'

export const mapelStatusLabel: Record<MapelStatus, string> = {
  aktif: 'Aktif',
  nonaktif: 'Nonaktif',
}

export const mapelStatusOptions: { value: MapelStatus; label: string }[] = [
  { value: 'aktif', label: mapelStatusLabel.aktif },
  { value: 'nonaktif', label: mapelStatusLabel.nonaktif },
]
