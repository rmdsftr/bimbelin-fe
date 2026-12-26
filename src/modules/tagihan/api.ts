import { api, mapResult } from '@/shared/api'
import type {
  CalonTagihanResponse,
  CatatPembayaranRequest,
  CreateTagihanRequest,
  TagihanListResponse,
  TagihanResponse,
  TambahItemTagihanRequest,
  UpdateTagihanRequest,
  UpdateTagihanStatusRequest,
} from './dto'
import type {
  CalonTagihanList,
  CatatPembayaranInput,
  CalonTagihanParams,
  CreateTagihanInput,
  EditTagihanInput,
  TagihanDetail,
  TagihanList,
  TagihanListParams,
} from './types'

const toCalonTagihanList = (dto: CalonTagihanResponse): CalonTagihanList => ({
  items: dto.items.map((item) => ({
    siswaId: item.siswa_id,
    nama: item.nama_siswa,
    jumlahPertemuan: item.jumlah_pertemuan,
    subtotal: Number(item.subtotal),
    pertemuan: item.pertemuan.map((pertemuan) => ({
      id: pertemuan.pertemuan_siswa_id,
      pertemuanId: pertemuan.pertemuan_id,
      mapel: pertemuan.nama_mapel,
      tanggal: pertemuan.tanggal,
      jamMulai: pertemuan.jam_mulai,
      jamSelesai: pertemuan.jam_selesai,
      tarif: Number(pertemuan.tarif),
      biayaTambahan: Number(pertemuan.biaya_tambahan),
      jumlah: Number(pertemuan.jumlah),
    })),
  })),
  total: dto.total,
})

const toCalonTagihanQuery = ({ search, page, pageSize }: CalonTagihanParams) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (keyword) query.set('search', keyword)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const toTagihanList = (dto: TagihanListResponse): TagihanList => ({
  items: dto.items.map((item) => ({
    id: item.tagihan_id,
    nomor: item.nomor,
    tanggal: item.tanggal,
    status: item.status,
    statusPembayaran: item.status_pembayaran,
    namaSiswa: item.siswa.nama_siswa,
    total: Number(item.total),
    jumlahItem: item.jumlah_item,
  })),
  total: dto.total,
})

const tagihanPath = (id: string) => `/tagihan/${encodeURIComponent(id)}`

const toTagihanDetail = (dto: TagihanResponse): TagihanDetail => ({
  id: dto.tagihan_id,
  nomor: dto.nomor,
  tanggal: dto.tanggal,
  status: dto.status,
  statusPembayaran: dto.status_pembayaran,
  siswa: {
    id: dto.siswa.siswa_id,
    nama: dto.siswa.nama_siswa,
    namaWali: dto.siswa.nama_wali,
    noHpWali: dto.siswa.no_hp_wali,
    emailWali: dto.siswa.email_wali,
  },
  subtotal: Number(dto.subtotal),
  diskon: Number(dto.diskon),
  total: Number(dto.total),
  terbayar: Number(dto.terbayar),
  sisa: Number(dto.sisa),
  catatan: dto.catatan,
  dibuatOleh: dto.dibuat_oleh?.nama ?? null,
  item: dto.item.map((item) => ({
    id: item.tagihan_item_id,
    pertemuanId: item.pertemuan_id,
    mapel: item.nama_mapel,
    tanggal: item.tanggal,
    jamMulai: item.jam_mulai,
    jamSelesai: item.jam_selesai,
    tarif: Number(item.tarif),
    biayaTambahan: Number(item.biaya_tambahan),
    jumlah: Number(item.jumlah),
  })),
  pembayaran: dto.pembayaran.map((item) => ({
    id: item.pembayaran_id,
    tanggalBayar: item.tanggal_bayar,
    jumlah: Number(item.jumlah),
    catatan: item.catatan,
    dicatatOleh: item.dicatat_oleh?.nama ?? null,
  })),
})

const toTagihanQuery = (params: TagihanListParams) => {
  const query = new URLSearchParams()
  const keyword = params.search.trim()
  if (keyword) query.set('search', keyword)
  if (params.status) query.set('status', params.status)
  if (params.statusPembayaran) query.set('status_pembayaran', params.statusPembayaran)
  if (params.tanggalDari) query.set('tanggal_dari', params.tanggalDari)
  if (params.tanggalSampai) query.set('tanggal_sampai', params.tanggalSampai)
  query.set('urutan', params.urutan)
  query.set('page', String(params.page))
  query.set('page_size', String(params.pageSize))
  return query.toString()
}

export const tagihanApi = {
  detail: async (id: string) => toTagihanDetail(await api.get<TagihanResponse>(tagihanPath(id))),
  finalkan: async (id: string) =>
    mapResult(
      await api.patch<TagihanResponse>(`${tagihanPath(id)}/status`, {
        status: 'final',
      } satisfies UpdateTagihanStatusRequest),
      toTagihanDetail,
    ),
  update: async (id: string, input: EditTagihanInput) =>
    mapResult(
      await api.patch<TagihanResponse>(tagihanPath(id), {
        ...(input.diskon !== undefined && { diskon: input.diskon ? Number(input.diskon) : 0 }),
        catatan: input.catatan.trim() || null,
      } satisfies UpdateTagihanRequest),
      toTagihanDetail,
    ),
  tambahItem: async (id: string, pertemuanSiswaIds: string[]) =>
    mapResult(
      await api.post<TagihanResponse>(`${tagihanPath(id)}/item`, {
        pertemuan_siswa_ids: pertemuanSiswaIds,
      } satisfies TambahItemTagihanRequest),
      toTagihanDetail,
    ),
  keluarkanItem: async (id: string, itemId: string) =>
    mapResult(
      await api.delete<TagihanResponse>(`${tagihanPath(id)}/item/${encodeURIComponent(itemId)}`),
      toTagihanDetail,
    ),
  catatPembayaran: async (id: string, input: CatatPembayaranInput) =>
    mapResult(
      await api.post<TagihanResponse>('/tagihan/pembayaran', {
        tagihan_id: id,
        jumlah: Number(input.jumlah),
        ...(input.tanggalBayar && { tanggal_bayar: input.tanggalBayar }),
        catatan: input.catatan.trim() || null,
      } satisfies CatatPembayaranRequest),
      toTagihanDetail,
    ),
  remove: async (id: string) => mapResult(await api.delete<unknown>(tagihanPath(id)), () => undefined),
  list: async (params: TagihanListParams) =>
    toTagihanList(await api.get<TagihanListResponse>(`/tagihan?${toTagihanQuery(params)}`)),
  calon: async (params: CalonTagihanParams) =>
    toCalonTagihanList(await api.get<CalonTagihanResponse>(`/tagihan/calon?${toCalonTagihanQuery(params)}`)),
  create: async (input: CreateTagihanInput) =>
    mapResult(
      await api.post<TagihanResponse>('/tagihan', {
        siswa_id: input.siswaId,
        pertemuan_siswa_ids: input.pertemuanSiswaIds,
        diskon: input.diskon ? Number(input.diskon) : 0,
        catatan: input.catatan.trim() || null,
      } satisfies CreateTagihanRequest),
      () => undefined,
    ),
}
