import type { StatusPembayaran, TagihanStatus, TagihanUrutan } from './types'

type BadgeTone = 'primary' | 'success' | 'neutral' | 'danger' | 'warning'

export const tagihanStatusLabel: Record<TagihanStatus, string> = {
  draft: 'Draft',
  final: 'Final',
}

export const tagihanStatusTone: Record<TagihanStatus, BadgeTone> = {
  draft: 'neutral',
  final: 'primary',
}

export const statusPembayaranLabel: Record<StatusPembayaran, string> = {
  belum: 'Belum Bayar',
  sebagian: 'Sebagian',
  lunas: 'Lunas',
}

export const statusPembayaranTone: Record<StatusPembayaran, BadgeTone> = {
  belum: 'danger',
  sebagian: 'warning',
  lunas: 'success',
}

export const tagihanStatusOptions: { value: TagihanStatus | ''; label: string }[] = [
  { value: '', label: 'Semua' },
  { value: 'draft', label: tagihanStatusLabel.draft },
  { value: 'final', label: tagihanStatusLabel.final },
]

export const statusPembayaranOptions: { value: StatusPembayaran | ''; label: string }[] = [
  { value: '', label: 'Semua' },
  { value: 'belum', label: statusPembayaranLabel.belum },
  { value: 'sebagian', label: statusPembayaranLabel.sebagian },
  { value: 'lunas', label: statusPembayaranLabel.lunas },
]

export const urutanOptions: { value: TagihanUrutan; label: string }[] = [
  { value: 'desc', label: 'Terbaru' },
  { value: 'asc', label: 'Terlama' },
]

export const formatTanggalAngka = (tanggal: string) => {
  const [year, month, day] = tanggal.split('-')
  return `${day}/${month}/${year}`
}

const pad = (value: number) => String(value).padStart(2, '0')

export const hariIniIso = (today = new Date()) =>
  `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
