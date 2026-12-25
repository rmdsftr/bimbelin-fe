import type {
  CreateJenjangRequest,
  JenjangListResponse,
  JenjangResponse,
  PatchJenjangRequest,
  ReorderJenjangRequest,
  CreateMapelRequest,
  DeleteMapelResponse,
  InactiveMapelConflict,
  MapelListResponse,
  MapelResponse,
  PatchMapelRequest,
  CreateMateriRequest,
  MateriListResponse,
  PatchMateriRequest,
  ReorderMateriRequest,
  MateriResponse,
  MapelTutorListResponse,
  CreateTutorMapelRequest,
  CreateTutorMapelResponse,
  TutorMapelListResponse,
} from './dto'
import { api, isApiError, mapResult, type ApiResult } from '@/shared/api'
import type {
  Jenjang,
  JenjangList,
  JenjangListParams,
  JenjangPayload,
  Mapel,
  MapelInput,
  MapelList,
  MapelListParams,
  MapelRef,
  MapelStatus,
  Materi,
  MateriFilter,
  MateriList,
  MateriPayload,
  MateriUpdate,
  MapelTutorList,
  MapelTutorParams,
  TutorMapel,
  TutorMapelInput,
  TutorMapelList,
  TutorMapelParams,
  TutorMapelResult,
} from './types'

const toJenjang = (dto: JenjangResponse): Jenjang => ({
  id: String(dto.id),
  urutan: dto.urutan,
  jenjang: dto.nama_jenjang,
  defaultTarif: dto.default_tarif === null ? null : Number(dto.default_tarif),
  defaultDurasi: dto.default_durasi_menit,
  kelasMin: dto.kelas_min,
  kelasMax: dto.kelas_max,
})

const toMapel = (dto: MapelResponse): Mapel => ({
  id: String(dto.id),
  nama: dto.nama_mapel,
  status: dto.is_active ? 'aktif' : 'nonaktif',
  totalMateri: dto.total_materi,
  totalTutor: dto.total_tutor,
})

const MAX_PAGE_SIZE = 100

const toPageQuery = ({ page, pageSize }: JenjangListParams) =>
  new URLSearchParams({ page: String(page), page_size: String(pageSize) }).toString()

const fetchJenjangPage = async (params: JenjangListParams): Promise<JenjangList> => {
  const result = await api.get<JenjangListResponse>(`/master/jenjang?${toPageQuery(params)}`)
  return { items: result.items.map(toJenjang), total: result.total }
}

const fetchAllJenjang = async (): Promise<Jenjang[]> => {
  const first = await fetchJenjangPage({ page: 1, pageSize: MAX_PAGE_SIZE })
  const items = [...first.items]
  for (let page = 2; items.length < first.total; page++) {
    const next = await fetchJenjangPage({ page, pageSize: MAX_PAGE_SIZE })
    if (next.items.length === 0) break
    items.push(...next.items)
  }
  return items
}

const toMapelQuery = ({ status, page, pageSize }: MapelListParams) => {
  const query = new URLSearchParams()
  if (status) query.set('status', status)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const fetchMapelPage = async (params: MapelListParams): Promise<MapelList> => {
  const result = await api.get<MapelListResponse>(`/master/mapel?${toMapelQuery(params)}`)
  return { items: result.items.map(toMapel), total: result.total }
}

const fetchAllMapel = async (status?: MapelStatus): Promise<Mapel[]> => {
  const first = await fetchMapelPage({ status, page: 1, pageSize: MAX_PAGE_SIZE })
  const items = [...first.items]
  for (let page = 2; items.length < first.total; page++) {
    const next = await fetchMapelPage({ status, page, pageSize: MAX_PAGE_SIZE })
    if (next.items.length === 0) break
    items.push(...next.items)
  }
  return items
}

const toMateri = (dto: MateriResponse): Materi => ({
  id: String(dto.id),
  urutan: dto.urutan,
  topik: dto.topik,
  deskripsi: dto.deskripsi ?? '',
  jenjang: dto.nama_jenjang,
  jenjangId: String(dto.jenjang_id),
  mapelId: String(dto.mapel_id),
  mapelNama: dto.nama_mapel,
  status: dto.is_active ? 'aktif' : 'nonaktif',
})

const toMateriList = (dto: MateriListResponse): MateriList => ({
  items: dto.items.map(toMateri),
  total: dto.total,
})

const toMateriQuery = ({ search, jenjang, mapel, status, page, pageSize }: MateriFilter) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (keyword) query.set('search', keyword)
  if (jenjang) query.set('jenjang', jenjang)
  if (mapel) query.set('mapel', mapel)
  query.set('status', status)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const toCreateMateriRequest = (input: MateriPayload): CreateMateriRequest => ({
  mapel_id: Number(input.mapelId),
  jenjang_id: Number(input.jenjangId),
  topik: input.topik.trim(),
  deskripsi: input.deskripsi.trim() || null,
})

const fetchMateriPage = async (filter: MateriFilter) =>
  toMateriList(await api.get<MateriListResponse>(`/master/materi?${toMateriQuery(filter)}`))

const fetchAllMateri = async (filter: MateriFilter): Promise<MateriList> => {
  const first = await fetchMateriPage({ ...filter, page: 1, pageSize: MAX_PAGE_SIZE })
  const items = [...first.items]
  for (let page = 2; items.length < first.total; page++) {
    const next = await fetchMateriPage({ ...filter, page, pageSize: MAX_PAGE_SIZE })
    if (next.items.length === 0) break
    items.push(...next.items)
  }
  return { items, total: first.total }
}

const toPatchMateriRequest = (original: Materi, input: MateriUpdate): PatchMateriRequest => {
  const topik = input.topik.trim()
  const deskripsi = input.deskripsi.trim()
  return {
    ...(topik !== original.topik && { topik }),
    ...(deskripsi !== original.deskripsi && { deskripsi: deskripsi || null }),
  }
}

const toTarifRequest = (tarif: number | null) => (tarif === null ? null : tarif.toFixed(2))

const toCreateJenjangRequest = (input: JenjangPayload): CreateJenjangRequest => ({
  nama_jenjang: input.jenjang.trim(),
  ...(input.defaultTarif !== null && { default_tarif: toTarifRequest(input.defaultTarif) }),
  ...(input.defaultDurasi !== null && { default_durasi_menit: input.defaultDurasi }),
  ...(input.kelasMin !== null && input.kelasMax !== null && { kelas_min: input.kelasMin, kelas_max: input.kelasMax }),
})

const toPatchJenjangRequest = (original: Jenjang, input: JenjangPayload): PatchJenjangRequest => {
  const nama = input.jenjang.trim()
  return {
    ...(nama !== original.jenjang && { nama_jenjang: nama }),
    ...(input.defaultTarif !== original.defaultTarif && { default_tarif: toTarifRequest(input.defaultTarif) }),
    ...(input.defaultDurasi !== original.defaultDurasi && { default_durasi_menit: input.defaultDurasi }),
    ...((input.kelasMin !== original.kelasMin || input.kelasMax !== original.kelasMax) && {
      kelas_min: input.kelasMin,
      kelas_max: input.kelasMax,
    }),
  }
}

export const jenjangApi: {
  list: (params: JenjangListParams) => Promise<JenjangList>
  listAll: () => Promise<Jenjang[]>
  create: (input: JenjangPayload) => Promise<ApiResult<void>>
  update: (original: Jenjang, input: JenjangPayload) => Promise<ApiResult<void>>
  remove: (id: string) => Promise<ApiResult<void>>
  reorder: (ids: string[]) => Promise<ApiResult<void>>
} = {
  list: fetchJenjangPage,
  listAll: fetchAllJenjang,
  create: (input) => api.post<void>('/master/jenjang', toCreateJenjangRequest(input)),
  update: (original, input) =>
    api.patch<void>(`/master/jenjang/${original.id}`, toPatchJenjangRequest(original, input)),
  remove: (id) => api.delete<void>(`/master/jenjang/${id}`),
  reorder: (ids) =>
    api.put<void>('/master/jenjang/urutan', { ids: ids.map(Number) } satisfies ReorderJenjangRequest),
}

export const mapelApi: {
  list: (params: MapelListParams) => Promise<MapelList>
  listAll: (status?: MapelStatus) => Promise<Mapel[]>
  create: (input: MapelInput) => Promise<ApiResult<void>>
  update: (id: string, input: MapelInput) => Promise<ApiResult<void>>
  remove: (id: string) => Promise<ApiResult<{ softDelete: boolean }>>
  activate: (id: string) => Promise<ApiResult<void>>
} = {
  list: fetchMapelPage,
  listAll: fetchAllMapel,
  create: (input) =>
    api.post<void>('/master/mapel', { nama_mapel: input.nama.trim() } satisfies CreateMapelRequest),
  update: (id, input) =>
    api.patch<void>(`/master/mapel/${id}`, { nama_mapel: input.nama.trim() } satisfies PatchMapelRequest),
  remove: async (id) =>
    mapResult(await api.delete<DeleteMapelResponse>(`/master/mapel/${id}`), (data) => ({
      softDelete: data.soft_delete,
    })),
  activate: (id) => api.post<void>(`/master/mapel/${id}/aktifkan`),
}

export const toInactiveMapel = (error: unknown): MapelRef | null => {
  if (!isApiError(error) || error.status !== 'CONFLICT') return null
  const data = error.data as Partial<InactiveMapelConflict> | undefined
  if (data?.is_active !== false || data.id === undefined || data.nama_mapel === undefined) return null
  return { id: String(data.id), nama: data.nama_mapel }
}

export const materiApi: {
  list: (filter: MateriFilter) => Promise<MateriList>
  create: (input: MateriPayload) => Promise<ApiResult<void>>
  update: (original: Materi, input: MateriUpdate) => Promise<ApiResult<void>>
  remove: (id: string) => Promise<ApiResult<void>>
  reorder: (mapelId: string, jenjangId: string, ids: string[]) => Promise<ApiResult<void>>
} = {
  list: (filter) => (filter.all ? fetchAllMateri(filter) : fetchMateriPage(filter)),
  create: (input) => api.post<void>('/master/materi', toCreateMateriRequest(input)),
  update: (original, input) =>
    api.patch<void>(`/master/materi/${original.id}`, toPatchMateriRequest(original, input)),
  remove: (id) => api.delete<void>(`/master/materi/${id}`),
  reorder: (mapelId, jenjangId, ids) =>
    api.put<void>('/master/materi/urutan', {
      mapel_id: Number(mapelId),
      jenjang_id: Number(jenjangId),
      ids: ids.map(Number),
    } satisfies ReorderMateriRequest),
}

const toMapelTutorList = (dto: MapelTutorListResponse): MapelTutorList => ({
  items: dto.items.map((mapel) => ({
    id: String(mapel.id),
    nama: mapel.nama_mapel,
    totalTutor: mapel.total_tutor,
    tutor: mapel.tutors.map((tutor) => ({ id: tutor.id, nama: tutor.nama_tutor })),
  })),
  total: dto.total,
})

const toMapelTutorQuery = ({ search, mapelId, status, page, pageSize }: MapelTutorParams) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (status) query.set('status', status)
  if (keyword) query.set('search', keyword)
  if (mapelId) query.set('mapel_id', mapelId)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

export const tutorApi = {
  create: async ({ mapelId, tutorIds }: TutorMapelInput): Promise<ApiResult<TutorMapelResult>> =>
    mapResult(
      await api.post<CreateTutorMapelResponse>('/tutoring/tutor-mapel', {
        mapel_id: Number(mapelId),
        user_ids: tutorIds,
      } satisfies CreateTutorMapelRequest),
      (data) => ({ ditambahkan: data.ditambahkan, sudahTerdaftar: data.sudah_terdaftar }),
    ),
  remove: (mapelId: string, tutorId: string) =>
    api.delete<void>(`/tutoring/tutor-mapel/${encodeURIComponent(mapelId)}/${encodeURIComponent(tutorId)}`),
  list: async (params: MapelTutorParams) =>
    toMapelTutorList(await api.get<MapelTutorListResponse>(`/tutoring/tutor-mapel?${toMapelTutorQuery(params)}`)),
  listMapel: async (tutorId: string, { page, pageSize }: TutorMapelParams): Promise<TutorMapelList> => {
    const query = new URLSearchParams({ page: String(page), page_size: String(pageSize) })
    const data = await api.get<TutorMapelListResponse>(
      `/tutoring/tutor-mapel/${encodeURIComponent(tutorId)}?${query.toString()}`,
    )
    return {
      items: data.items.map((item) => ({ id: String(item.id), nama: item.nama_mapel, totalMateri: item.total_materi })),
      total: data.total,
    }
  },
  listAllMapel: async (tutorId: string): Promise<TutorMapel[]> => {
    const first = await tutorApi.listMapel(tutorId, { page: 1, pageSize: MAX_PAGE_SIZE })
    const items = [...first.items]
    for (let page = 2; items.length < first.total; page++) {
      const next = await tutorApi.listMapel(tutorId, { page, pageSize: MAX_PAGE_SIZE })
      if (next.items.length === 0) break
      items.push(...next.items)
    }
    return items
  },
}
