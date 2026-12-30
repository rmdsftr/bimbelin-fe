export type SiswaListItemResponse = {
  id: string
  nama_siswa: string
  nama_jenjang: string
  kelas: number
  sekolah: string
  status: 'aktif' | 'nonaktif'
}

export type SiswaListResponse = {
  items: SiswaListItemResponse[]
  total: number
  page: number
  page_size: number
}

export type TutorSiswaResponse = {
  siswa_id: string
  nama_siswa: string
  kelas: number
  nama_jenjang: string
  nama_sekolah: string
  mapel: {
    mapel_id: number
    nama_mapel: string
  }[]
}

export type TutorSiswaListResponse = {
  items: TutorSiswaResponse[]
  total: number
  page: number
  page_size: number
}

export type CalonSiswaResponse = {
  siswa_id: string
  nama_siswa: string
  kelas: number
  jenjang_id: number
  nama_jenjang: string
  default_durasi_menit: number | null
}

export type CalonSiswaListResponse = {
  items: CalonSiswaResponse[]
  total: number
  page: number
  page_size: number
}

export type SiswaSummaryResponse = {
  total_siswa: number
  total_siswa_aktif: number
  total_sekolah: number
}

export type CreateSiswaRequest = {
  nama_siswa: string
  nickname: string
  jenjang_id: number
  kelas: number
  sekolah: string
  nisn?: string
  nama_wali?: string
  no_hp_wali?: string
  email_wali?: string
  alamat?: string
  catatan?: string
}

export type SiswaDetailResponse = {
  id: string
  nisn: string | null
  nama_siswa: string
  nickname: string
  jenjang_id: number
  nama_jenjang: string
  kelas: number
  sekolah: string
  nama_wali: string | null
  no_hp_wali: string | null
  email_wali: string | null
  alamat: string | null
  catatan: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type CreateSiswaResponse = SiswaDetailResponse

export type UpdateSiswaStatusRequest = {
  status: 'aktif' | 'nonaktif'
}

export type UpdateSiswaRequest = {
  nisn?: string | null
  nama_siswa?: string
  nickname?: string
  jenjang_id?: number
  kelas?: number
  sekolah?: string
  nama_wali?: string | null
  no_hp_wali?: string | null
  email_wali?: string | null
  alamat?: string | null
  catatan?: string | null
}

export type SiswaTarifResponse = {
  id: string
  jenjang_id: number
  nama_jenjang: string
  mapel_id: number
  nama_mapel: string
  tarif: string
  catatan: string | null
  tutor: { tutor_id: string; nama_tutor: string }[]
}

export type CreateSiswaTarifResponse = Omit<SiswaTarifResponse, 'tutor'> & {
  siswa_id: string
}

export type CreateSiswaTarifRequest = {
  siswa_id: string
  jenjang_id: number
  mapel_id: number
  tarif: number
  catatan?: string
}

export type UpdateSiswaTarifRequest = {
  tarif: number
  catatan: string | null
}

export type UpdateSiswaTarifResponse = CreateSiswaTarifResponse

export type CreateSiswaTutorRequest = {
  siswa_id: string
  mapel_id: number
  tutor_ids: string[]
}

export type CreateSiswaTutorResponse = {
  ditambahkan: number
  sudah_terdaftar: number
}
