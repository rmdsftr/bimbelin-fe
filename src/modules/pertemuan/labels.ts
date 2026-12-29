import { formatRupiah, formatThousands, parseDigits } from '@/shared/lib/format'
import type { PertemuanStatus } from './types'

export type RiwayatStatusFilter = 'semua' | 'selesai' | 'batal'

export type HonorFilter = 'semua' | 'kosong'

export const HONOR_KOSONG = 'Belum diisi'

export const formatHonor = (value: number | null) => (value === null ? '–' : formatRupiah(value))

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

export const honorOptions: { value: HonorFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'kosong', label: HONOR_KOSONG },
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

const tanggalWaktuFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export const formatTanggalWaktu = (iso: string) => tanggalWaktuFormat.format(new Date(iso))

export const formatDurasiTambahan = (menit: number) => (menit > 0 ? `${menit} menit` : '–')

export const formatJam = (jamMulai: string, jamSelesai: string, durasi: number) =>
  `${jamMulai} – ${jamSelesai} · ${durasi} menit`

export type PeriodePreset = 'semua' | 'hari-ini' | 'minggu-ini' | 'bulan-ini'

export type PeriodeFilter = { preset: PeriodePreset } | { preset: 'rentang'; dari: string; sampai: string }

export const periodePresetOptions: { value: PeriodePreset; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'hari-ini', label: 'Hari ini' },
  { value: 'minggu-ini', label: 'Minggu ini' },
  { value: 'bulan-ini', label: 'Bulan ini' },
]

const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const formatMulai = (tanggal: string, jamMulai: string, today = new Date()) =>
  tanggal === toIsoDate(today) ? `jam ${jamMulai}` : `${formatTanggal(tanggal)} jam ${jamMulai}`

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

export const parseBiaya = (text: string) => {
  const minus = text.trim().startsWith('-') ? '-' : ''
  const [whole = '', ...rest] = text.split(',')
  const bulat = parseDigits(whole)
  if (!rest.length) return `${minus}${bulat}`
  return `${minus}${bulat || '0'}.${rest.join('').replace(/\D/g, '').slice(0, 2)}`
}

export const formatBiaya = (value: string) => {
  const minus = value.startsWith('-') ? '-' : ''
  const [whole = '', decimal] = value.replace('-', '').split('.')
  return `${minus}${formatThousands(whole)}${decimal === undefined ? '' : `,${decimal}`}`
}

export const parseHonor = (text: string) => parseBiaya(text.replace(/-/g, ''))

const PENILAIAN_STATUS_LABEL: Record<string, string> = { draft: 'Draft' }

export const penilaianStatusLabel = (status: string) => PENILAIAN_STATUS_LABEL[status] ?? status

export const urutanOptions: { value: 'asc' | 'desc'; label: string }[] = [
  { value: 'desc', label: 'Terbaru' },
  { value: 'asc', label: 'Terlama' },
]
