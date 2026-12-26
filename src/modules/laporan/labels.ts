import type { LaporanStatus } from './types'

type BadgeTone = 'primary' | 'success' | 'neutral' | 'danger' | 'warning'

export const statusLabel: Record<LaporanStatus, string> = {
  draft: 'Draft',
  final: 'Final',
}

export const statusTone: Record<LaporanStatus, BadgeTone> = {
  draft: 'neutral',
  final: 'primary',
}

export const statusOptions: { value: LaporanStatus | ''; label: string }[] = [
  { value: '', label: 'Semua' },
  { value: 'draft', label: statusLabel.draft },
  { value: 'final', label: statusLabel.final },
]

export const urutanOptions: { value: 'asc' | 'desc'; label: string }[] = [
  { value: 'desc', label: 'Terbaru' },
  { value: 'asc', label: 'Terlama' },
]
