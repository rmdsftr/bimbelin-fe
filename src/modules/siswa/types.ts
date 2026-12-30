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
  nickname: string
  jenjangId: string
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

export type TutorSiswa = {
  id: string
  nama: string
  kelas: string
  jenjang: string
  sekolah: string
  mapel: {
    id: string
    nama: string
  }[]
}

export type TutorSiswaFilter = {
  search: string
  jenjang?: string
  mapelId?: string
}

export type CalonSiswa = {
  id: string
  nama: string
  kelas: string
  jenjangId: string
  jenjang: string
  defaultDurasi: number | null
}

export type SiswaSummary = {
  total: number
  totalAktif: number
  totalSekolah: number
}

export type SiswaInput = {
  nama: string
  nickname: string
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

export type SiswaTarifJenjang = {
  id: string
  jenjangId: string
  jenjang: string
  tarif: SiswaTarif[]
}

export type SiswaTarif = {
  id: string
  jenjangId: string
  jenjang: string
  mapelId: string
  mapel: string
  tarif: number
  catatan: string
  tutor: SiswaTutor[]
}

export type SiswaTutor = {
  id: string
  nama: string
}

export type SiswaTarifInput = {
  jenjangId: string
  mapelId: string
  mapel: string
  tarif: string
  catatan: string
}
