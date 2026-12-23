import type { SiswaListResponse, SiswaResponse, SiswaSummaryResponse } from './dto'
import { mockSiswa } from './mock'
import type { Siswa, SiswaList, SiswaListParams, SiswaSummary } from './types'

const toSiswa = (dto: SiswaResponse): Siswa => ({
  id: dto.siswa_id,
  nama: dto.nama,
  jenjang: dto.jenjang,
  kelas: dto.kelas,
  sekolah: dto.sekolah,
  status: dto.status,
})

const toSiswaList = (dto: SiswaListResponse): SiswaList => ({
  items: dto.items.map(toSiswa),
  total: dto.total,
})

const toSiswaSummary = (dto: SiswaSummaryResponse): SiswaSummary => ({
  total: dto.total,
  totalAktif: dto.total_aktif,
  totalSekolah: dto.total_sekolah,
})

export const siswaApi = {
  list: async ({ search, jenjang, status, page, pageSize }: SiswaListParams) =>
    toSiswaList(
      await mockSiswa.listSiswa({
        search: search.trim() || undefined,
        jenjang,
        status,
        page,
        page_size: pageSize,
      }),
    ),
  summary: async () => toSiswaSummary(await mockSiswa.summarySiswa()),
}
