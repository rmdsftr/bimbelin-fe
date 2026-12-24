export type PertemuanStatusResponse = 'terjadwal' | 'selesai' | 'batal'

export type PertemuanResponse = {
  id: string
  nama_mapel: string
  tanggal: string
  jam_mulai: string
  durasi_menit: number
  status: PertemuanStatusResponse
  nama_tutor: string
  nama_siswa: string
  lokasi: string
  catatan: string | null
}

export type ListPertemuanParams = {
  search?: string
  status?: PertemuanStatusResponse[]
  urutan?: 'asc' | 'desc'
  mapel?: string
  tanggal_dari?: string
  tanggal_sampai?: string
  page: number
  page_size: number
}

export type PertemuanListResponse = {
  items: PertemuanResponse[]
  total: number
  page: number
  page_size: number
}
