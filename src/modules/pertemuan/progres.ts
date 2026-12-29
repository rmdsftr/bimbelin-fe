import type { PertemuanProgres } from './types'

type PertemuanTab = 'info' | 'materi' | 'penilaian' | 'selesai'

type LockedTabs = { penilaian: boolean }

export const lockedTabs = (progres: PertemuanProgres | undefined): LockedTabs => ({
  penilaian: progres ? !progres.materi : false,
})

export const toUnlockedTab = (tab: PertemuanTab, locked: LockedTabs): PertemuanTab =>
  tab === 'penilaian' && locked.penilaian ? 'materi' : tab

export const isJadwalTerkunci = ({ dokumentasi, absensi }: PertemuanProgres) => dokumentasi > 0 || absensi

export const isSiapDiselesaikan = ({
  materi,
  komponenPenilaian,
  dokumentasi,
  absensi,
  penilaianSiswa,
}: PertemuanProgres) =>
  materi &&
  komponenPenilaian.sudah >= komponenPenilaian.total &&
  dokumentasi > 0 &&
  absensi &&
  penilaianSiswa.sudah >= penilaianSiswa.total
