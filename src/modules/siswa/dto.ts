export type SiswaResponse = {
  siswa_id: string
  nama: string
  jenjang: string
  kelas: string
  sekolah: string
  status: 'aktif' | 'nonaktif'
}

export type ListSiswaParams = {
  search?: string
  jenjang?: string
  status?: 'aktif' | 'nonaktif'
  page: number
  page_size: number
}

export type SiswaListResponse = {
  items: SiswaResponse[]
  total: number
  page: number
  page_size: number
}

export type SiswaSummaryResponse = {
  total: number
  total_aktif: number
  total_sekolah: number
}
