export type JenjangResponse = {
  id: number
  nama_jenjang: string
  urutan: number
  default_tarif: string | null
  default_durasi_menit: number | null
  kelas_min: number | null
  kelas_max: number | null
}

export type PatchJenjangRequest = {
  nama_jenjang?: string
  default_tarif?: string | null
  default_durasi_menit?: number | null
  kelas_min?: number | null
  kelas_max?: number | null
}

export type ReorderJenjangRequest = {
  ids: number[]
}

export type JenjangListResponse = {
  items: JenjangResponse[]
  total: number
  page: number
  page_size: number
}

export type CreateJenjangRequest = {
  nama_jenjang: string
  default_tarif?: string | null
  default_durasi_menit?: number | null
  kelas_min?: number | null
  kelas_max?: number | null
}

export type MapelResponse = {
  id: number
  nama_mapel: string
  is_active: boolean
  total_materi: number
  total_tutor: number
}

export type CreateMapelRequest = {
  nama_mapel: string
}

export type MapelListResponse = {
  items: MapelResponse[]
  total: number
  page: number
  page_size: number
}

export type DeleteMapelResponse = {
  soft_delete: boolean
}

export type PatchMateriRequest = {
  topik?: string
  deskripsi?: string | null
  tujuan?: { id?: number; deskripsi: string }[]
}

export type ReorderMateriRequest = {
  mapel_id: number
  jenjang_id: number
  ids: number[]
}

export type ReorderTujuanRequest = {
  ids: number[]
}

export type InactiveMapelConflict = {
  id: number
  nama_mapel: string
  is_active: false
}

export type PatchMapelRequest = {
  nama_mapel: string
}

export type TujuanResponse = {
  id: number
  urutan: number
  deskripsi: string
}

export type MateriResponse = {
  id: number
  mapel_id: number
  nama_mapel: string
  jenjang_id: number
  nama_jenjang: string
  topik: string
  deskripsi: string | null
  urutan: number
  is_active: boolean
  tujuan: TujuanResponse[]
}

export type MateriListResponse = {
  items: MateriResponse[]
  total: number
  page: number
  page_size: number
}

export type CreateMateriRequest = {
  mapel_id: number
  jenjang_id: number
  topik: string
  deskripsi: string | null
  tujuan: string[]
}

export type CreateTutorMapelRequest = {
  mapel_id: number
  user_ids: string[]
}

export type CreateTutorMapelResponse = {
  ditambahkan: number
  sudah_terdaftar: number
}

export type MapelTutorItemResponse = {
  id: string
  nama_tutor: string
}

export type MapelTutorResponse = {
  id: number
  nama_mapel: string
  is_active: boolean
  total_tutor: number
  tutors: MapelTutorItemResponse[]
}

export type MapelTutorListResponse = {
  items: MapelTutorResponse[]
  total: number
  page: number
  page_size: number
}
