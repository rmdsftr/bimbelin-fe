import { api, mapResult, type ApiResult } from '@/shared/api'
import type {
  CalonSiswaListResponse,
  CalonSiswaResponse,
  CreateSiswaRequest,
  CreateSiswaResponse,
  SiswaDetailResponse,
  SiswaListItemResponse,
  SiswaListResponse,
  SiswaSummaryResponse,
  CreateSiswaTarifRequest,
  CreateSiswaTarifResponse,
  CreateSiswaTutorRequest,
  CreateSiswaTutorResponse,
  UpdateSiswaRequest,
  UpdateSiswaStatusRequest,
  UpdateSiswaTarifRequest,
  UpdateSiswaTarifResponse,
  SiswaTarifResponse,
  TutorSiswaListResponse,
  TutorSiswaResponse,
} from './dto'
import type {
  CalonSiswa,
  CreatedSiswa,
  Siswa,
  SiswaDetail,
  SiswaInput,
  SiswaList,
  SiswaListParams,
  SiswaStatus,
  SiswaSummary,
  SiswaTarif,
  SiswaTarifInput,
  TutorSiswa,
  TutorSiswaFilter,
} from './types'

const toSiswaListItem = (dto: SiswaListItemResponse): Siswa => ({
  id: dto.id,
  nama: dto.nama_siswa,
  jenjang: dto.nama_jenjang,
  kelas: String(dto.kelas),
  sekolah: dto.sekolah,
  status: dto.status,
})

const toSiswaDetail = (dto: SiswaDetailResponse): SiswaDetail => ({
  id: dto.id,
  nama: dto.nama_siswa,
  nickname: dto.nickname,
  jenjang: dto.nama_jenjang,
  kelas: String(dto.kelas),
  sekolah: dto.sekolah,
  status: dto.is_active ? 'aktif' : 'nonaktif',
  jenjangId: String(dto.jenjang_id),
  nisn: dto.nisn ?? '',
  catatan: dto.catatan ?? '',
  wali: {
    nama: dto.nama_wali ?? '',
    noHp: dto.no_hp_wali ?? '',
    email: dto.email_wali ?? '',
    alamat: dto.alamat ?? '',
  },
})

const toCreateSiswaRequest = (input: SiswaInput): CreateSiswaRequest => {
  const optional = (value: string) => value.trim() || undefined
  return {
    nama_siswa: input.nama.trim(),
    nickname: input.nickname.trim(),
    jenjang_id: Number(input.jenjangId),
    kelas: Number(input.kelas.trim()),
    sekolah: input.sekolah.trim(),
    nisn: optional(input.nisn),
    nama_wali: optional(input.namaWali),
    no_hp_wali: optional(input.noHpWali),
    email_wali: optional(input.emailWali),
    alamat: optional(input.alamat),
    catatan: optional(input.catatan),
  }
}

const toUpdateSiswaRequest = (original: SiswaDetail, input: SiswaInput): UpdateSiswaRequest => {
  const nama = input.nama.trim()
  const nickname = input.nickname.trim()
  const kelas = input.kelas.trim()
  const sekolah = input.sekolah.trim()
  const optional = (value: string, current: string) => {
    const next = value.trim()
    return next === current ? undefined : next || null
  }
  const request: UpdateSiswaRequest = {
    ...(nama !== original.nama && { nama_siswa: nama }),
    ...(nickname !== original.nickname && { nickname }),
    ...((input.jenjangId !== original.jenjangId || kelas !== original.kelas) && {
      jenjang_id: Number(input.jenjangId),
      kelas: Number(kelas),
    }),
    ...(sekolah !== original.sekolah && { sekolah }),
    nisn: optional(input.nisn, original.nisn),
    nama_wali: optional(input.namaWali, original.wali.nama),
    no_hp_wali: optional(input.noHpWali, original.wali.noHp),
    email_wali: optional(input.emailWali, original.wali.email),
    alamat: optional(input.alamat, original.wali.alamat),
    catatan: optional(input.catatan, original.catatan),
  }
  return Object.fromEntries(Object.entries(request).filter(([, value]) => value !== undefined))
}

const toSiswaQuery = ({ search, jenjang, status, page, pageSize }: SiswaListParams) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (keyword) query.set('search', keyword)
  if (jenjang) query.set('jenjang', jenjang)
  if (status) query.set('status', status)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const toSiswaList = (dto: SiswaListResponse): SiswaList => ({
  items: dto.items.map(toSiswaListItem),
  total: dto.total,
})

const toTutorSiswa = (dto: TutorSiswaResponse): TutorSiswa => ({
  id: dto.siswa_id,
  nama: dto.nama_siswa,
  kelas: String(dto.kelas),
  jenjang: dto.nama_jenjang,
  sekolah: dto.nama_sekolah,
  mapel: dto.mapel.map((item) => ({ id: String(item.mapel_id), nama: item.nama_mapel })),
})

const toCalonSiswa = (dto: CalonSiswaResponse): CalonSiswa => ({
  id: dto.siswa_id,
  nama: dto.nama_siswa,
  kelas: String(dto.kelas),
  jenjangId: String(dto.jenjang_id),
  jenjang: dto.nama_jenjang,
  defaultDurasi: dto.default_durasi_menit,
})

const toSiswaSummary = (dto: SiswaSummaryResponse): SiswaSummary => ({
  total: dto.total_siswa,
  totalAktif: dto.total_siswa_aktif,
  totalSekolah: dto.total_sekolah,
})

const toSiswaTarif = (dto: SiswaTarifResponse): SiswaTarif => ({
  id: dto.id,
  jenjangId: String(dto.jenjang_id),
  jenjang: dto.nama_jenjang,
  mapelId: String(dto.mapel_id),
  mapel: dto.nama_mapel,
  tarif: Number(dto.tarif),
  catatan: dto.catatan ?? '',
  tutor: dto.tutor.map((item) => ({ id: item.tutor_id, nama: item.nama_tutor })),
})

const toCreateTarifRequest = (siswaId: string, input: SiswaTarifInput): CreateSiswaTarifRequest => {
  const catatan = input.catatan.trim()
  return {
    siswa_id: siswaId,
    jenjang_id: Number(input.jenjangId),
    mapel_id: Number(input.mapelId),
    tarif: Number(input.tarif),
    ...(catatan && { catatan }),
  }
}

const toUpdateTarifRequest = (input: SiswaTarifInput): UpdateSiswaTarifRequest => ({
  tarif: Number(input.tarif),
  catatan: input.catatan.trim() || null,
})

const MAX_PAGE_SIZE = 100

const fetchTutorSiswaPage = (tutorId: string, { search, jenjang, mapelId }: TutorSiswaFilter, page: number) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (keyword) query.set('search', keyword)
  if (mapelId) query.set('mapel_id', mapelId)
  if (jenjang) query.set('jenjang', jenjang)
  query.set('page', String(page))
  query.set('page_size', String(MAX_PAGE_SIZE))
  return api.get<TutorSiswaListResponse>(`/tutoring/siswa-mapel/${encodeURIComponent(tutorId)}?${query.toString()}`)
}

export const siswaApi = {
  list: async (params: SiswaListParams) =>
    toSiswaList(await api.get<SiswaListResponse>(`/siswa?${toSiswaQuery(params)}`)),
  listAllTutor: async (tutorId: string, filter: TutorSiswaFilter): Promise<TutorSiswa[]> => {
    const first = await fetchTutorSiswaPage(tutorId, filter, 1)
    const items = [...first.items]
    for (let page = 2; items.length < first.total; page++) {
      const next = await fetchTutorSiswaPage(tutorId, filter, page)
      if (next.items.length === 0) break
      items.push(...next.items)
    }
    return items.map(toTutorSiswa)
  },
  listCalon: async (mapelId: string, search: string, pageSize: number): Promise<CalonSiswa[]> => {
    const query = new URLSearchParams({ search, page: '1', page_size: String(pageSize) })
    const data = await api.get<CalonSiswaListResponse>(
      `/tutoring/calon-siswa/${encodeURIComponent(mapelId)}?${query.toString()}`,
    )
    return data.items.map(toCalonSiswa)
  },
  summary: async () => toSiswaSummary(await api.get<SiswaSummaryResponse>('/siswa/ringkasan')),
  detail: async (id: string) =>
    toSiswaDetail(await api.get<SiswaDetailResponse>(`/siswa/${encodeURIComponent(id)}`)),
  create: async (input: SiswaInput): Promise<ApiResult<CreatedSiswa>> =>
    mapResult(await api.post<CreateSiswaResponse>('/siswa', toCreateSiswaRequest(input)), (created) => ({
      id: created.id,
      nama: created.nama_siswa,
    })),
  update: async (original: SiswaDetail, input: SiswaInput) =>
    mapResult(
      await api.patch<SiswaDetailResponse>(
        `/siswa/${encodeURIComponent(original.id)}`,
        toUpdateSiswaRequest(original, input),
      ),
      toSiswaDetail,
    ),
  updateStatus: async (id: string, status: SiswaStatus) =>
    mapResult(
      await api.patch<SiswaDetailResponse>(`/siswa/status/${encodeURIComponent(id)}`, {
        status,
      } satisfies UpdateSiswaStatusRequest),
      toSiswaDetail,
    ),
  remove: (id: string) => api.delete<void>(`/siswa/${encodeURIComponent(id)}`),
  tarif: async (id: string) =>
    (await api.get<SiswaTarifResponse[]>(`/siswa/tarif/${encodeURIComponent(id)}`)).map(toSiswaTarif),
  createTarif: (id: string, input: SiswaTarifInput) =>
    api.post<CreateSiswaTarifResponse>('/siswa/tarif', toCreateTarifRequest(id, input)),
  updateTarif: (id: string, input: SiswaTarifInput) =>
    api.patch<UpdateSiswaTarifResponse>(`/siswa/tarif/${encodeURIComponent(id)}`, toUpdateTarifRequest(input)),
  removeTarif: (id: string) => api.delete<void>(`/siswa/tarif/${encodeURIComponent(id)}`),
  addTutor: (siswaId: string, mapelId: string, tutorIds: string[]) =>
    api.post<CreateSiswaTutorResponse>('/tutoring/siswa-tutor', {
      siswa_id: siswaId,
      mapel_id: Number(mapelId),
      tutor_ids: tutorIds,
    } satisfies CreateSiswaTutorRequest),
  removeTutor: (siswaId: string, mapelId: string, tutorId: string) =>
    api.delete<void>(
      `/tutoring/siswa-tutor/${encodeURIComponent(siswaId)}/${encodeURIComponent(mapelId)}/${encodeURIComponent(tutorId)}`,
    ),
  sekolah: (search: string) => {
    const keyword = search.trim()
    return api.get<string[]>(keyword ? `/siswa/sekolah?${new URLSearchParams({ search: keyword })}` : '/siswa/sekolah')
  },
}
