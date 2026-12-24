import type { PertemuanListResponse, PertemuanResponse } from './dto'
import { mockPertemuan } from './mock'
import type { Pertemuan, PertemuanList, PertemuanListParams } from './types'

const toPertemuan = (dto: PertemuanResponse): Pertemuan => ({
  id: dto.id,
  mapel: dto.nama_mapel,
  tanggal: dto.tanggal,
  jamMulai: dto.jam_mulai,
  durasi: dto.durasi_menit,
  status: dto.status,
  tutor: dto.nama_tutor,
  siswa: dto.nama_siswa,
  lokasi: dto.lokasi,
  catatan: dto.catatan ?? '',
})

const toPertemuanList = (dto: PertemuanListResponse): PertemuanList => ({
  items: dto.items.map(toPertemuan),
  total: dto.total,
})

export const pertemuanApi = {
  list: async ({ search, status, urutan, mapel, tanggalDari, tanggalSampai, page, pageSize }: PertemuanListParams) =>
    toPertemuanList(
      await mockPertemuan.listPertemuan({
        search: search.trim() || undefined,
        status,
        urutan,
        mapel,
        tanggal_dari: tanggalDari,
        tanggal_sampai: tanggalSampai,
        page,
        page_size: pageSize,
      }),
    ),
}
