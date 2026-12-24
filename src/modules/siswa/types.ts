export type SiswaStatus = 'aktif' | 'nonaktif'

export type Siswa = {
  id: string
  nama: string
  jenjang: string
  kelas: string
  sekolah: string
  status: SiswaStatus
}

export type SiswaDetail = Siswa & {
  nisn: string
  catatan: string
  wali: {
    nama: string
    noHp: string
    email: string
    alamat: string
  }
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

export type SiswaInput = {
  nama: string
  jenjangId: string
  kelas: string
  sekolah: string
  nisn: string
  namaWali: string
  noHpWali: string
  emailWali: string
  alamat: string
  catatan: string
}

export type CreatedSiswa = {
  id: string
  nama: string
}
