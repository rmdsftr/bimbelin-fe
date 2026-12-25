import { api, mapResult, type ApiResult } from '@/shared/api'
import type {
  CreateSiswaRequest,
  CreateSiswaResponse,
  SiswaDetailResponse,
  SiswaListItemResponse,
  SiswaListResponse,
  SiswaSummaryResponse,
  CreateSiswaTarifRequest,
  CreateSiswaTarifResponse,
  UpdateSiswaTarifRequest,
  UpdateSiswaTarifResponse,
  SiswaTarifResponse,
} from './dto'
import type {
  CreatedSiswa,
  Siswa,
  SiswaDetail,
  SiswaInput,
  SiswaList,
  SiswaListParams,
  SiswaSummary,
  SiswaTarif,
  SiswaTarifInput,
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

export const siswaApi = {
  list: async (params: SiswaListParams) =>
    toSiswaList(await api.get<SiswaListResponse>(`/siswa?${toSiswaQuery(params)}`)),
  summary: async () => toSiswaSummary(await api.get<SiswaSummaryResponse>('/siswa/ringkasan')),
  detail: async (id: string) =>
    toSiswaDetail(await api.get<SiswaDetailResponse>(`/siswa/${encodeURIComponent(id)}`)),
  create: async (input: SiswaInput): Promise<ApiResult<CreatedSiswa>> =>
    mapResult(await api.post<CreateSiswaResponse>('/siswa', toCreateSiswaRequest(input)), (created) => ({
      id: created.id,
      nama: created.nama_siswa,
    })),
  tarif: async (id: string) =>
    (await api.get<SiswaTarifResponse[]>(`/siswa/tarif/${encodeURIComponent(id)}`)).map(toSiswaTarif),
  createTarif: async (id: string, input: SiswaTarifInput) =>
    mapResult(await api.post<CreateSiswaTarifResponse>('/siswa/tarif', toCreateTarifRequest(id, input)), toSiswaTarif),
  updateTarif: async (id: string, input: SiswaTarifInput) =>
    mapResult(
      await api.patch<UpdateSiswaTarifResponse>(`/siswa/tarif/${encodeURIComponent(id)}`, toUpdateTarifRequest(input)),
      toSiswaTarif,
    ),
  removeTarif: (id: string) => api.delete<void>(`/siswa/tarif/${encodeURIComponent(id)}`),
  sekolah: (search: string) => {
    const keyword = search.trim()
    return api.get<string[]>(keyword ? `/siswa/sekolah?${new URLSearchParams({ search: keyword })}` : '/siswa/sekolah')
  },
}
