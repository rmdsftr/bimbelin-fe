export type Jenjang = {
  id: string
  urutan: number
  jenjang: string
  defaultTarif: number | null
  defaultDurasi: number | null
  kelasMin: number | null
  kelasMax: number | null
}

export type JenjangListParams = {
  page: number
  pageSize: number
}

export type JenjangList = {
  items: Jenjang[]
  total: number
}

export type JenjangInput = {
  jenjang: string
  defaultTarif: string
  defaultDurasi: string
  kelasMin: string
  kelasMax: string
}

export type JenjangPayload = {
  jenjang: string
  defaultTarif: number | null
  defaultDurasi: number | null
  kelasMin: number | null
  kelasMax: number | null
}

export type MapelStatus = 'aktif' | 'nonaktif'

export type Mapel = {
  id: string
  nama: string
  status: MapelStatus
  totalMateri: number
  totalTutor: number
}

export type MapelRef = Pick<Mapel, 'id' | 'nama'>

export type MapelListParams = {
  status?: MapelStatus
  page: number
  pageSize: number
}

export type MapelList = {
  items: Mapel[]
  total: number
}

export type MapelInput = {
  nama: string
}

export type MateriStatus = MapelStatus

export type Materi = {
  id: string
  urutan: number
  topik: string
  deskripsi: string
  jenjang: string
  jenjangId: string
  mapelId: string
  mapelNama: string
  status: MateriStatus
}

export type MateriInput = {
  topik: string
  deskripsi: string
  jenjang: string | null
  jenjangId: string | null
  mapelId: string
}

export type MateriPayload = {
  topik: string
  deskripsi: string
  jenjangId: string
  mapelId: string
}

export type MateriUpdate = {
  topik: string
  deskripsi: string
}

export type MateriFilter = {
  search: string
  jenjang?: string
  mapel?: string
  status: MateriStatus
  page: number
  pageSize: number
  all?: boolean
}

export type MateriList = {
  items: Materi[]
  total: number
}

export type MapelTutorItem = {
  id: string
  nama: string
}

export type MapelTutor = {
  id: string
  nama: string
  totalTutor: number
  tutor: MapelTutorItem[]
}

export type TutorMapelRemoval = {
  mapel: Pick<MapelTutor, 'id' | 'nama'>
  tutor: MapelTutorItem
}

export type TutorMapelInput = {
  mapelId: string
  tutorIds: string[]
}

export type TutorMapelResult = {
  ditambahkan: number
  sudahTerdaftar: number
}

export type MapelTutorParams = {
  search: string
  mapelId?: string
  status: MapelStatus
  page: number
  pageSize: number
}

export type TutorMapel = {
  id: string
  nama: string
  totalMateri: number
}

export type TutorMapelList = {
  items: TutorMapel[]
  total: number
}

export type TutorMapelParams = {
  page: number
  pageSize: number
}

export type MapelTutorList = {
  items: MapelTutor[]
  total: number
}
