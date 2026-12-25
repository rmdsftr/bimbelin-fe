import { api } from '@/shared/api'
import type {
  CreatePertemuanRequest,
  CreatePertemuanResponse,
  PertemuanDetailResponse,
  PertemuanListResponse,
  PertemuanMateriResponse,
  PertemuanResponse,
  TambahSiswaPertemuanRequest,
  TambahTutorPertemuanRequest,
  UpdateMateriPertemuanRequest,
  UpdateSiswaPertemuanRequest,
  UpdateTutorPertemuanRequest,
} from './dto'
import type {
  CreatedPertemuan,
  EditSiswaPertemuanInput,
  EditTutorPertemuanInput,
  Pertemuan,
  PertemuanDetail,
  PertemuanInput,
  PertemuanList,
  PertemuanListParams,
  PertemuanMateri,
  TutorHonorInput,
} from './types'

const toPertemuan = (dto: PertemuanResponse): Pertemuan => ({
  id: dto.pertemuan_id,
  mapel: dto.nama_mapel,
  tanggal: dto.tanggal,
  jamMulai: dto.jam_mulai,
  jamSelesai: dto.jam_selesai,
  durasi: dto.durasi_menit,
  status: dto.status,
  tutor: dto.tutor.map((item) => item.nama_tutor).join(', '),
  siswa: dto.siswa.map((item) => item.nama_siswa).join(', '),
  lokasi: dto.lokasi,
  catatan: dto.catatan ?? '',
})

const toPertemuanList = (dto: PertemuanListResponse): PertemuanList => ({
  items: dto.items.map(toPertemuan),
  total: dto.total,
})

const toPertemuanMateri = (item: PertemuanMateriResponse): PertemuanMateri => ({
  id: String(item.materi_id),
  topik: item.topik,
  deskripsi: item.deskripsi ?? '',
  tujuan: item.tujuan.map((tujuan) => ({ id: String(tujuan.tujuan_id), teks: tujuan.tujuan_materi })),
})

const toPertemuanDetail = ({ pertemuan, siswa, tutor, materi }: PertemuanDetailResponse): PertemuanDetail => ({
  id: pertemuan.pertemuan_id,
  mapelId: String(pertemuan.mapel_id),
  mapel: pertemuan.nama_mapel,
  tanggal: pertemuan.tanggal,
  jamMulai: pertemuan.jam_mulai,
  jamSelesai: pertemuan.jam_selesai,
  durasi: pertemuan.durasi_menit,
  status: pertemuan.status,
  lokasi: pertemuan.lokasi,
  catatan: pertemuan.catatan ?? '',
  totalPertemuan: Number(pertemuan.total_pertemuan),
  bagiHasilTutor: Number(pertemuan.bagi_hasil_tutor),
  bagiHasilOwner: Number(pertemuan.bagi_hasil_owner),
  dibuatOleh: pertemuan.dibuat_oleh?.nama ?? '',
  diperbaruiPada: pertemuan.diperbarui_pada,
  siswa: siswa.map((item) => ({
    id: item.pertemuan_siswa_id,
    siswaId: item.siswa_id,
    nama: item.nama_siswa,
    hadir: item.kehadiran,
    tarif: Number(item.tarif),
    biayaTambahan: Number(item.biaya_tambahan),
    catatan: item.catatan ?? '',
  })),
  tutor: tutor.map((item) => ({
    id: item.pertemuan_tutor_id,
    tutorId: item.tutor_id,
    nama: item.nama_tutor,
    honor: Number(item.honor),
    honorTambahan: Number(item.honor_tambahan),
    totalHonor: Number(item.total_honor),
  })),
  materi: materi.map(toPertemuanMateri),
})

const toPertemuanQuery = ({
  search,
  status,
  urutan,
  mapelId,
  tanggalDari,
  tanggalSampai,
  page,
  pageSize,
}: PertemuanListParams) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (status.length) query.set('status', status.join(','))
  query.set('urutan', urutan)
  if (mapelId) query.set('mapel_id', mapelId)
  if (tanggalDari) query.set('tanggal_dari', tanggalDari)
  if (tanggalSampai) query.set('tanggal_sampai', tanggalSampai)
  if (keyword) query.set('search', keyword)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const toCreatePertemuanRequest = (input: PertemuanInput): CreatePertemuanRequest => {
  const catatan = input.catatan.trim()
  return {
    mapel_id: Number(input.mapelId),
    siswa: input.siswaIds.map((id) => ({ siswa_id: id })),
    tutor: input.tutor.map((item) => ({ tutor_id: item.tutorId, honor: Number(item.honor) })),
    tanggal: input.tanggal,
    jam_mulai: input.jamMulai,
    durasi_menit: Number(input.durasi),
    lokasi: input.lokasi.trim(),
    ...(catatan && { catatan }),
  }
}

export const pertemuanApi = {
  addSiswa: async (id: string, siswaIds: string[]) =>
    toPertemuanDetail(
      await api.post<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}/siswa`, {
        siswa: siswaIds.map((siswaId) => ({ siswa_id: siswaId })),
      } satisfies TambahSiswaPertemuanRequest),
    ),
  updateSiswa: async (id: string, siswaId: string, input: EditSiswaPertemuanInput) =>
    toPertemuanDetail(
      await api.patch<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/siswa/${encodeURIComponent(siswaId)}`,
        {
          kehadiran: input.kehadiran,
          ...(input.kehadiran && { biaya_tambahan: Number(input.biayaTambahan) }),
          catatan: input.catatan.trim() || null,
        } satisfies UpdateSiswaPertemuanRequest,
      ),
    ),
  updateTutor: async (id: string, tutorId: string, input: EditTutorPertemuanInput) =>
    toPertemuanDetail(
      await api.patch<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/tutor/${encodeURIComponent(tutorId)}`,
        {
          honor: Number(input.honor),
          honor_tambahan: Number(input.honorTambahan),
        } satisfies UpdateTutorPertemuanRequest,
      ),
    ),
  addTutor: async (id: string, tutor: TutorHonorInput[]) =>
    toPertemuanDetail(
      await api.post<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}/tutor`, {
        tutor: tutor.map((item) => ({ tutor_id: item.tutorId, honor: Number(item.honor) })),
      } satisfies TambahTutorPertemuanRequest),
    ),
  removeTutor: async (id: string, tutorId: string) =>
    toPertemuanDetail(
      await api.delete<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/tutor/${encodeURIComponent(tutorId)}`,
      ),
    ),
  removeSiswa: async (id: string, siswaId: string) =>
    toPertemuanDetail(
      await api.delete<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/siswa/${encodeURIComponent(siswaId)}`,
      ),
    ),
  updateMateri: async (id: string, materiIds: string[]) =>
    (
      await api.put<PertemuanMateriResponse[]>(`/pertemuan/${encodeURIComponent(id)}/materi`, {
        materi_ids: materiIds.map(Number),
      } satisfies UpdateMateriPertemuanRequest)
    ).map(toPertemuanMateri),
  detail: async (id: string) =>
    toPertemuanDetail(await api.get<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}`)),
  create: async (input: PertemuanInput): Promise<CreatedPertemuan> => {
    const created = await api.post<CreatePertemuanResponse>('/pertemuan', toCreatePertemuanRequest(input))
    return { id: created.id, mapel: created.nama_mapel }
  },
  list: async (params: PertemuanListParams) =>
    toPertemuanList(await api.get<PertemuanListResponse>(`/pertemuan?${toPertemuanQuery(params)}`)),
  listByTutor: async (tutorId: string, params: PertemuanListParams) =>
    toPertemuanList(
      await api.get<PertemuanListResponse>(
        `/tutoring/pertemuan/${encodeURIComponent(tutorId)}?${toPertemuanQuery(params)}`,
      ),
    ),
}
