export type LaporanInput = {
  siswaId: string
  periodeMulai?: string
  periodeSelesai?: string
  pertemuanSiswaIds: string[]
}

export type BuatLaporanInput = LaporanInput & {
  narasi: string
}

export type UbahLaporanInput = {
  narasi: string
  periodeMulai: string
  periodeSelesai: string
}

export type NilaiPertemuan = {
  pertemuanSiswaId: string
  tanggal: string
  rataNilai: number | null
}

export type LaporanPertemuan = NilaiPertemuan & {
  pertemuanId: string
  jamMulai: string
  jamSelesai: string
}

export type LaporanStatus = 'draft' | 'final'

export type Laporan = {
  id: string
  siswa: {
    id: string
    nama: string
  }
  mapelId: string
  mapel: string
  periodeMulai: string
  periodeSelesai: string
  status: LaporanStatus
  narasi: string
  dibuatOleh: {
    id: string
    nama: string
  } | null
  createdAt: string
  pertemuan: LaporanPertemuan[]
}

export type LaporanListParams = {
  mapelId?: string
  status?: LaporanStatus
  tanggalDari?: string
  tanggalSampai?: string
  urutan: 'asc' | 'desc'
  page: number
  pageSize: number
}

export type LaporanList = {
  items: Laporan[]
  total: number
}

export type NarasiStatus = 'idle' | 'streaming' | 'selesai' | 'gagal'
