import { api, ApiError, mapResult, readSse, type ErrorEnvelope } from '@/shared/api'
import type {
  CreateLaporanRequest,
  LaporanListResponse,
  LaporanResponse,
  NarasiNilaiEvent,
  NarasiRequest,
  NarasiSelesaiEvent,
  NarasiTeksEvent,
  NilaiPertemuanResponse,
  UpdateLaporanRequest,
  UpdateLaporanStatusRequest,
} from './dto'
import type {
  BuatLaporanInput,
  Laporan,
  LaporanInput,
  LaporanList,
  LaporanListParams,
  NilaiPertemuan,
  UbahLaporanInput,
} from './types'

const toNarasiRequest = (input: LaporanInput): NarasiRequest => ({
  siswa_id: input.siswaId,
  periode_mulai: input.periodeMulai,
  periode_selesai: input.periodeSelesai,
  pertemuan_siswa_ids: input.pertemuanSiswaIds,
})

const toCreateLaporanRequest = (input: BuatLaporanInput): CreateLaporanRequest => ({
  ...toNarasiRequest(input),
  narasi: input.narasi.trim(),
})

const toUpdateLaporanRequest = (original: Laporan, input: UbahLaporanInput): UpdateLaporanRequest => {
  const narasi = input.narasi.trim()
  return {
    ...(narasi !== original.narasi && { narasi }),
    ...(input.periodeMulai !== original.periodeMulai && { periode_mulai: input.periodeMulai }),
    ...(input.periodeSelesai !== original.periodeSelesai && { periode_selesai: input.periodeSelesai }),
  }
}

const laporanPath = (id: string) => `/laporan/${encodeURIComponent(id)}`

const toNilaiPertemuan = (dto: NilaiPertemuanResponse): NilaiPertemuan => ({
  pertemuanSiswaId: dto.pertemuan_siswa_id,
  tanggal: dto.tanggal,
  rataNilai: dto.rata_nilai,
})

const toLaporan = (dto: LaporanResponse): Laporan => ({
  id: dto.laporan_id,
  siswa: { id: dto.siswa.siswa_id, nama: dto.siswa.nama_siswa },
  mapelId: String(dto.mapel_id),
  mapel: dto.nama_mapel,
  periodeMulai: dto.periode_mulai,
  periodeSelesai: dto.periode_selesai,
  status: dto.status,
  narasi: dto.narasi,
  dibuatOleh: dto.dibuat_oleh ? { id: dto.dibuat_oleh.user_id, nama: dto.dibuat_oleh.nama } : null,
  createdAt: dto.created_at,
  pertemuan: dto.pertemuan.map((item) => ({
    ...toNilaiPertemuan(item),
    pertemuanId: item.pertemuan_id,
    jamMulai: item.jam_mulai,
    jamSelesai: item.jam_selesai,
  })),
})

const toLaporanList = (dto: LaporanListResponse): LaporanList => ({
  items: dto.items.map(toLaporan),
  total: dto.total,
})

const toLaporanListQuery = ({ mapelId, status, tanggalDari, tanggalSampai, urutan, page, pageSize }: LaporanListParams) => {
  const query = new URLSearchParams()
  if (mapelId) query.set('mapel_id', mapelId)
  if (status) query.set('status', status)
  if (tanggalDari) query.set('tanggal_dari', tanggalDari)
  if (tanggalSampai) query.set('tanggal_sampai', tanggalSampai)
  query.set('urutan', urutan)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

type NarasiHandlers = {
  onNilai: (nilai: NilaiPertemuan[]) => void
  onTeks: (teks: string) => void
  onSelesai: (narasi: string) => void
}

export const laporanApi = {
  listSiswa: async (siswaId: string, params: LaporanListParams) =>
    toLaporanList(
      await api.get<LaporanListResponse>(
        `/laporan/siswa/${encodeURIComponent(siswaId)}?${toLaporanListQuery(params)}`,
      ),
    ),

  streamNarasi: async (input: LaporanInput, { onNilai, onTeks, onSelesai }: NarasiHandlers, signal: AbortSignal) => {
    const response = await api.stream('/laporan/siswa/narasi', toNarasiRequest(input), signal)
    let selesai = false
    await readSse(response, ({ event, data }) => {
      if (event === 'nilai') onNilai((data as NarasiNilaiEvent).pertemuan.map(toNilaiPertemuan))
      if (event === 'teks') onTeks((data as NarasiTeksEvent).teks)
      if (event === 'error') throw new ApiError(response.status, data as ErrorEnvelope)
      if (event === 'selesai') {
        selesai = true
        onSelesai((data as NarasiSelesaiEvent).narasi)
      }
    })
    if (!selesai) throw new ApiError(0, null)
  },

  create: async (input: BuatLaporanInput) =>
    mapResult(await api.post<LaporanResponse>('/laporan/siswa', toCreateLaporanRequest(input)), toLaporan),

  update: async (original: Laporan, input: UbahLaporanInput) =>
    mapResult(
      await api.patch<LaporanResponse>(laporanPath(original.id), toUpdateLaporanRequest(original, input)),
      toLaporan,
    ),

  downloadPdf: (id: string) => api.download(`/laporan/pdf/${encodeURIComponent(id)}`),
  finalkan: async (id: string) =>
    mapResult(
      await api.patch<LaporanResponse>(`${laporanPath(id)}/status`, {
        status: 'final',
      } satisfies UpdateLaporanStatusRequest),
      toLaporan,
    ),

  remove: async (id: string) => mapResult(await api.delete<unknown>(laporanPath(id)), () => undefined),
}
