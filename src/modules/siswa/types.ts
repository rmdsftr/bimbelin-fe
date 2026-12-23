export type SiswaStatus = 'aktif' | 'nonaktif'

export type Siswa = {
  id: string
  nama: string
  jenjang: string
  kelas: string
  sekolah: string
  status: SiswaStatus
}

export type SiswaListParams = {
  search: string
  jenjang?: string
  status?: SiswaStatus
  page: number
  pageSize: number
}

export type SiswaList = {
  items: Siswa[]
  total: number
}

export type SiswaSummary = {
  total: number
  totalAktif: number
  totalSekolah: number
}
