import type { PertemuanStatus } from './types'

export type RiwayatStatusFilter = 'semua' | 'selesai' | 'batal'

export const statusLabel: Record<PertemuanStatus, string> = {
  terjadwal: 'Terjadwal',
  selesai: 'Selesai',
  batal: 'Batal',
}

export const statusTone: Record<PertemuanStatus, 'info' | 'success' | 'danger'> = {
  terjadwal: 'info',
  selesai: 'success',
  batal: 'danger',
}

export const riwayatStatusOptions: { value: RiwayatStatusFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'selesai', label: statusLabel.selesai },
  { value: 'batal', label: statusLabel.batal },
]

const tanggalFormat = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export const formatTanggal = (tanggal: string) => {
  const [year, month, day] = tanggal.split('-').map(Number)
  return tanggalFormat.format(new Date(year, month - 1, day))
}

const pad = (value: number) => String(value).padStart(2, '0')

export const formatJam = (jamMulai: string, durasi: number) => {
  const [hour, minute] = jamMulai.split(':').map(Number)
  const end = (hour * 60 + minute + durasi) % (24 * 60)
  return `${pad(hour)}:${pad(minute)} – ${pad(Math.floor(end / 60))}:${pad(end % 60)} · ${durasi} menit`
}

export type PeriodePreset = 'semua' | 'hari-ini' | 'minggu-ini' | 'bulan-ini'

export type PeriodeFilter = { preset: PeriodePreset } | { preset: 'rentang'; dari: string; sampai: string }

export const periodePresetOptions: { value: PeriodePreset; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'hari-ini', label: 'Hari ini' },
  { value: 'minggu-ini', label: 'Minggu ini' },
  { value: 'bulan-ini', label: 'Bulan ini' },
]

const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export function toPeriodeRange(periode: PeriodeFilter, today = new Date()): { dari?: string; sampai?: string } {
  switch (periode.preset) {
    case 'semua':
      return {}
    case 'hari-ini':
      return { dari: toIsoDate(today), sampai: toIsoDate(today) }
    case 'minggu-ini': {
      const monday = addDays(today, -((today.getDay() + 6) % 7))
      return { dari: toIsoDate(monday), sampai: toIsoDate(addDays(monday, 6)) }
    }
    case 'bulan-ini':
      return {
        dari: toIsoDate(new Date(today.getFullYear(), today.getMonth(), 1)),
        sampai: toIsoDate(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
      }
    case 'rentang':
      return { dari: periode.dari || undefined, sampai: periode.sampai || undefined }
  }
}

const shortFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

const formatShort = (tanggal: string) => {
  const [year, month, day] = tanggal.split('-').map(Number)
  return shortFormat.format(new Date(year, month - 1, day))
}

export function periodeLabel(periode: PeriodeFilter) {
  if (periode.preset !== 'rentang') return periodePresetOptions.find((o) => o.value === periode.preset)?.label ?? ''
  if (periode.dari && periode.sampai) {
    return periode.dari === periode.sampai
      ? formatShort(periode.dari)
      : `${formatShort(periode.dari)} – ${formatShort(periode.sampai)}`
  }
  return periode.dari ? `Sejak ${formatShort(periode.dari)}` : `Sampai ${formatShort(periode.sampai)}`
}
