export type PertemuanStatus = 'terjadwal' | 'selesai' | 'batal'

export type Pertemuan = {
  id: string
  mapel: string
  tanggal: string
  jamMulai: string
  durasi: number
  status: PertemuanStatus
  tutor: string
  siswa: string
  lokasi: string
  catatan: string
}

export type PertemuanListParams = {
  search: string
  status: PertemuanStatus[]
  urutan: 'asc' | 'desc'
  mapel?: string
  tanggalDari?: string
  tanggalSampai?: string
  page: number
  pageSize: number
}

export type PertemuanList = {
  items: Pertemuan[]
  total: number
}
