import type { PertemuanProgres } from './types'

type PertemuanTab = 'info' | 'materi' | 'penilaian' | 'selesai'

type LockedTabs = { penilaian: boolean; selesai: boolean }

export const lockedTabs = (progres: PertemuanProgres | undefined): LockedTabs => {
  if (!progres) return { penilaian: false, selesai: false }
  const penilaian = !progres.materi
  return {
    penilaian,
    selesai: penilaian || progres.komponenPenilaian.sudah < progres.komponenPenilaian.total,
  }
}

export const toUnlockedTab = (tab: PertemuanTab, locked: LockedTabs): PertemuanTab => {
  if (tab === 'selesai' && locked.selesai) return locked.penilaian ? 'materi' : 'penilaian'
  if (tab === 'penilaian' && locked.penilaian) return 'materi'
  return tab
}
