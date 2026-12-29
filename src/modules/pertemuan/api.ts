import { api, mapResult, type ApiResult } from '@/shared/api'
import type {
  CreatePertemuanRequest,
  CreatePertemuanResponse,
  CreateTutorPertemuanRequest,
  CreateTutorPertemuanResponse,
  DokumentasiResponse,
  PertemuanDetailResponse,
  PertemuanListResponse,
  PertemuanMateriResponse,
  PertemuanProgresResponse,
  PertemuanResponse,
  TambahSiswaPertemuanRequest,
  TambahTutorPertemuanRequest,
  UpdateMateriPertemuanRequest,
  UpdatePertemuanRequest,
  UpdateSiswaPertemuanRequest,
  UpdateStatusPertemuanRequest,
  UpdateTutorPertemuanRequest,
  CreatePenilaianRequest,
  PenilaianResponse,
  PenilaianPertemuanResponse,
  PenilaianTutorResponse,
  RiwayatPenilaianSiswaResponse,
  UpdateKomponenPenilaianRequest,
  UpdateKehadiranRequest,
  UpdatePenilaianSiswaRequest,
} from './dto'
import type {
  CreatedPenilaian,
  CreatedPertemuan,
  Dokumentasi,
  EditSiswaPertemuanInput,
  EditTutorPertemuanInput,
  FotoDokumentasi,
  IsiPenilaianInput,
  JadwalPertemuan,
  JadwalPertemuanInput,
  Pertemuan,
  PertemuanDetail,
  PertemuanInput,
  PertemuanList,
  PertemuanListParams,
  MateriBaruInput,
  PertemuanMateri,
  PertemuanProgres,
  TutorHonorInput,
  TutorPertemuanDetail,
  TutorPertemuanInput,
  KomponenPenilaianInput,
  KehadiranInput,
  PenilaianKomponen,
  PenilaianSiswa,
  PenilaianTutor,
  RiwayatPenilaianList,
  RiwayatPenilaianParams,
} from './types'

const toPertemuan = (dto: PertemuanResponse): Pertemuan => ({
  id: dto.pertemuan_id,
  mapel: dto.nama_mapel,
  tanggal: dto.tanggal,
  jamMulai: dto.jam_mulai,
  jamSelesai: dto.jam_selesai,
  durasi: dto.durasi_menit,
  status: dto.status,
  tutor: dto.tutor.map((item) => item.nama_tutor),
  siswa: dto.siswa.map((item) => item.nama_siswa),
  lokasi: dto.lokasi,
})

const toPertemuanList = (dto: PertemuanListResponse): PertemuanList => ({
  items: dto.items.map(toPertemuan),
  total: dto.total,
})

const toPertemuanMateri = (item: PertemuanMateriResponse): PertemuanMateri => ({
  id: String(item.materi_id),
  topik: item.topik,
  deskripsi: item.deskripsi ?? '',
})

const toMateriBaruRequest = (input: MateriBaruInput) => ({
  jenjang_id: Number(input.jenjangId),
  topik: input.topik.trim(),
  deskripsi: input.deskripsi.trim() || null,
})

const toProgres = (progres: PertemuanProgresResponse): PertemuanProgres => ({
  materi: progres.materi,
  komponenPenilaian: progres.komponen_penilaian,
  absensi: progres.absensi,
  absensiAt: progres.absensi_at,
  penilaianSiswa: progres.penilaian_siswa,
  dokumentasi: progres.dokumentasi,
})

const toDokumentasi = (item: DokumentasiResponse): Dokumentasi => ({
  id: item.dokumentasi_id,
  url: item.url,
  keterangan: item.keterangan ?? '',
  pengunggahId: item.pengunggah.user_id,
  pengunggah: item.pengunggah.nama,
  createdAt: item.created_at,
})

const toDokumentasiList = (dto: DokumentasiResponse[]): Dokumentasi[] => dto.map(toDokumentasi)

const toNominal = (value?: string | null) => (value == null ? null : Number(value))

const toHonor = (value: string) => (value === '' ? null : Number(value))

const toJadwalPertemuan = ({ pertemuan }: PertemuanDetailResponse): JadwalPertemuan => ({
  id: pertemuan.pertemuan_id,
  tanggal: pertemuan.tanggal,
  jamMulai: pertemuan.jam_mulai,
  jamSelesai: pertemuan.jam_selesai,
  durasi: pertemuan.durasi_menit,
  lokasi: pertemuan.lokasi,
  catatan: pertemuan.catatan ?? '',
  diperbaruiPada: pertemuan.diperbarui_pada,
})

const toUpdatePertemuanRequest = (input: Partial<JadwalPertemuanInput>): UpdatePertemuanRequest => ({
  tanggal: input.tanggal,
  jam_mulai: input.jamMulai,
  durasi_menit: input.durasi === undefined ? undefined : Number(input.durasi),
  lokasi: input.lokasi,
  catatan: input.catatan === undefined ? undefined : input.catatan || null,
})

const toPertemuanDetail = ({
  pertemuan,
  siswa,
  tutor,
  materi,
  progres,
  dokumentasi,
}: PertemuanDetailResponse): PertemuanDetail => ({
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
  bagiHasilTutor: toNominal(pertemuan.bagi_hasil_tutor),
  bagiHasilOwner: toNominal(pertemuan.bagi_hasil_owner),
  dibuatOleh: pertemuan.dibuat_oleh?.nama ?? '',
  diperbaruiPada: pertemuan.diperbarui_pada,
  siswa: siswa.map((item) => ({
    id: item.pertemuan_siswa_id,
    siswaId: item.siswa_id,
    nama: item.nama_siswa,
    jenjangId: String(item.jenjang_id),
    hadir: item.kehadiran,
    durasiTambahan: item.durasi_tambahan,
    tarif: Number(item.tarif),
    biayaTambahan: Number(item.biaya_tambahan),
    catatan: item.catatan ?? '',
  })),
  tutor: tutor.map((item) => ({
    id: item.pertemuan_tutor_id,
    tutorId: item.tutor_id,
    nama: item.nama_tutor,
    honor: toNominal(item.honor),
    honorTambahan: Number(item.honor_tambahan),
    totalHonor: toNominal(item.total_honor),
  })),
  materi: materi.map(toPertemuanMateri),
  progres: toProgres(progres),
  dokumentasi: toDokumentasiList(dokumentasi),
})

const toTutorPertemuanDetail = ({
  pertemuan,
  siswa,
  tutor,
  materi,
  progres,
  dokumentasi,
}: PertemuanDetailResponse): TutorPertemuanDetail => ({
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
  dibuatOleh: pertemuan.dibuat_oleh?.nama ?? '',
  diperbaruiPada: pertemuan.diperbarui_pada,
  siswa: siswa.map((item) => ({
    id: item.pertemuan_siswa_id,
    siswaId: item.siswa_id,
    nama: item.nama_siswa,
    jenjangId: String(item.jenjang_id),
    hadir: item.kehadiran,
    durasiTambahan: item.durasi_tambahan,
    catatan: item.catatan ?? '',
  })),
  tutor: tutor.map((item) => ({
    id: item.pertemuan_tutor_id,
    tutorId: item.tutor_id,
    nama: item.nama_tutor,
    honor: toNominal(item.honor),
    honorTambahan: toNominal(item.honor_tambahan),
    totalHonor: toNominal(item.total_honor),
  })),
  materi: materi.map(toPertemuanMateri),
  progres: toProgres(progres),
  dokumentasi: toDokumentasiList(dokumentasi),
})

const toPertemuanQuery = ({
  search,
  status,
  urutan,
  mapelId,
  honorKosong,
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
  if (honorKosong) query.set('honor', 'kosong')
  if (tanggalDari) query.set('tanggal_dari', tanggalDari)
  if (tanggalSampai) query.set('tanggal_sampai', tanggalSampai)
  if (keyword) query.set('search', keyword)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const toCreateTutorPertemuanRequest = (input: TutorPertemuanInput): CreateTutorPertemuanRequest => {
  const catatan = input.catatan.trim()
  return {
    mapel_id: Number(input.mapelId),
    siswa: input.siswaIds.map((id) => ({ siswa_id: id })),
    tanggal: input.tanggal,
    jam_mulai: input.jamMulai,
    durasi_menit: Number(input.durasi),
    lokasi: input.lokasi.trim(),
    ...(catatan && { catatan }),
  }
}

const toCreatePertemuanRequest = (input: PertemuanInput): CreatePertemuanRequest => ({
  ...toCreateTutorPertemuanRequest(input),
  tutor: input.tutor.map((item) => ({ tutor_id: item.tutorId, honor: toHonor(item.honor) })),
})

const toCreatedPertemuan = (dto: Pick<CreatePertemuanResponse, 'id' | 'nama_mapel'>): CreatedPertemuan => ({
  id: dto.id,
  mapel: dto.nama_mapel,
})

const toPenilaianKomponen = (
  id: string,
  komponen: Omit<PenilaianTutorResponse['komponen'][number], 'id' | 'penilaian_id'>,
): PenilaianKomponen => ({
  id,
  urutan: komponen.urutan,
  materiId: String(komponen.materi_id),
  topikMateri: komponen.topik_materi,
  komponen: komponen.komponen,
  capaianSiswa: komponen.capaian_siswa,
  nilai: komponen.nilai === null ? null : String(komponen.nilai),
})

const toRiwayatPenilaianList = (dto: RiwayatPenilaianSiswaResponse): RiwayatPenilaianList => ({
  items: dto.items.map((item) => ({
    pertemuanSiswaId: item.pertemuan_siswa_id,
    pertemuanId: item.pertemuan_id,
    tanggal: item.tanggal,
    jamMulai: item.jam_mulai,
    jamSelesai: item.jam_selesai,
    mapelId: String(item.mapel_id),
    mapel: item.nama_mapel,
    sudahDilaporkan: item.sudah_dilaporkan,
    penilaian: item.penilaian.map((penilaian) => ({
      id: penilaian.penilaian_id,
      tutorId: penilaian.tutor_id,
      namaTutor: penilaian.nama_tutor,
      catatanTutor: penilaian.catatan_tutor ?? '',
      komponen: penilaian.materi
        .flatMap((materi) =>
          materi.komponen.map((komponen) => ({
            id: komponen.komponen_id,
            urutan: komponen.urutan,
            materiId: String(materi.materi_id),
            topikMateri: materi.topik,
            komponen: komponen.komponen,
            capaianSiswa: komponen.capaian_siswa,
            nilai: komponen.nilai === null ? null : String(komponen.nilai),
          })),
        )
        .sort((a, b) => a.urutan - b.urutan),
    })),
  })),
  total: dto.total,
})

const toRiwayatPenilaianQuery = ({
  mapelId,
  tanggalDari,
  tanggalSampai,
  urutan,
  page,
  pageSize,
}: RiwayatPenilaianParams) => {
  const query = new URLSearchParams()
  if (mapelId) query.set('mapel_id', mapelId)
  if (tanggalDari) query.set('tanggal_dari', tanggalDari)
  if (tanggalSampai) query.set('tanggal_sampai', tanggalSampai)
  query.set('urutan', urutan)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const toPenilaianTutor = (penilaian: PenilaianTutorResponse): PenilaianTutor => ({
  id: penilaian.penilaian_id,
  tutorId: penilaian.tutor_id,
  namaTutor: penilaian.nama_tutor,
  catatanTutor: penilaian.catatan_tutor ?? '',
  status: penilaian.status,
  komponen: penilaian.komponen.map((komponen) => toPenilaianKomponen(komponen.id, komponen)),
})

const toCreatedPenilaian = (penilaian: PenilaianResponse): CreatedPenilaian => ({
  id: penilaian.penilaian_id,
  tutorId: penilaian.tutor_id,
  catatanTutor: penilaian.catatan_tutor ?? '',
  status: penilaian.status,
  komponen: penilaian.komponen.map((komponen) => toPenilaianKomponen(komponen.komponen_id, komponen)),
})

const toPenilaianSiswaItem = (siswa: PenilaianPertemuanResponse[number]): PenilaianSiswa => ({
  pertemuanSiswaId: siswa.pertemuan_siswa_id,
  siswaId: siswa.siswa_id,
  nama: siswa.nama_siswa,
  hadir: siswa.kehadiran,
  durasiTambahan: siswa.durasi_tambahan,
  penilaian: siswa.penilaian.map(toPenilaianTutor),
})

const toPenilaianSiswa = (dto: PenilaianPertemuanResponse): PenilaianSiswa[] => dto.map(toPenilaianSiswaItem)

export const pertemuanApi = {
  update: async (id: string, input: Partial<JadwalPertemuanInput>) =>
    mapResult(
      await api.patch<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}`,
        toUpdatePertemuanRequest(input),
      ),
      toJadwalPertemuan,
    ),
  updateStatus: async (id: string, status: UpdateStatusPertemuanRequest['status']) =>
    mapResult(
      await api.patch<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}/status`, {
        status,
      } satisfies UpdateStatusPertemuanRequest),
      () => undefined,
    ),
  remove: async (id: string) =>
    mapResult(await api.delete<unknown>(`/pertemuan/${encodeURIComponent(id)}`), () => undefined),
  uploadDokumentasi: async (id: string, { file, keterangan }: Pick<FotoDokumentasi, 'file' | 'keterangan'>) => {
    const form = new FormData()
    form.append('foto', file)
    if (keterangan.trim()) form.append('keterangan', keterangan.trim())
    return mapResult(
      await api.post<DokumentasiResponse[]>(`/pertemuan/${encodeURIComponent(id)}/dokumentasi`, form),
      toDokumentasiList,
    )
  },
  removeDokumentasi: async (id: string, dokumentasiId: string) =>
    mapResult(
      await api.delete<DokumentasiResponse[]>(
        `/pertemuan/${encodeURIComponent(id)}/dokumentasi/${encodeURIComponent(dokumentasiId)}`,
      ),
      toDokumentasiList,
    ),
  updateKomponenPenilaian: async (penilaianId: string, komponenIds: string[]) =>
    mapResult(
      await api.put<PenilaianTutorResponse>(`/penilaian/komponen/${encodeURIComponent(penilaianId)}`, {
        komponen_ids: komponenIds,
      } satisfies UpdateKomponenPenilaianRequest),
      toPenilaianTutor,
    ),
  penilaian: async (pertemuanId: string) =>
    toPenilaianSiswa(
      await api.get<PenilaianPertemuanResponse>(`/penilaian/pertemuan/${encodeURIComponent(pertemuanId)}`),
    ),
  riwayatPenilaianSiswa: async (siswaId: string, params: RiwayatPenilaianParams) =>
    toRiwayatPenilaianList(
      await api.get<RiwayatPenilaianSiswaResponse>(
        `/penilaian/siswa/${encodeURIComponent(siswaId)}?${toRiwayatPenilaianQuery(params)}`,
      ),
    ),
  updateKehadiran: async (pertemuanId: string, kehadiran: KehadiranInput[]) =>
    mapResult(
      await api.put<PenilaianPertemuanResponse>(`/penilaian/kehadiran/${encodeURIComponent(pertemuanId)}`, {
        kehadiran: kehadiran.map(({ siswaId, hadir, durasiTambahan }) => ({
          siswa_id: siswaId,
          status_hadir: hadir,
          durasi_tambahan: hadir ? Number(durasiTambahan) : 0,
        })),
      } satisfies UpdateKehadiranRequest),
      toPenilaianSiswa,
    ),
  updatePenilaianSiswa: async (penilaianId: string, { catatan, komponen }: IsiPenilaianInput) =>
    mapResult(
      await api.put<PenilaianPertemuanResponse[number]>(`/penilaian/siswa/${encodeURIComponent(penilaianId)}`, {
        catatan_tutor: catatan.trim() || null,
        komponen: komponen.map((item) => ({
          komponen_id: item.id,
          capaian_siswa: item.capaianSiswa.trim() || null,
          nilai: item.nilai.trim() === '' ? null : Number(item.nilai),
        })),
      } satisfies UpdatePenilaianSiswaRequest),
      toPenilaianSiswaItem,
    ),
  createPenilaian: async (pertemuanSiswaId: string, { tutorId, materiId, komponen }: KomponenPenilaianInput) =>
    mapResult(
      await api.post<PenilaianResponse>('/penilaian/komponen', {
        pertemuan_siswa_id: pertemuanSiswaId,
        tutor_id: tutorId,
        komponen: komponen.map((teks) => ({ materi_id: Number(materiId), komponen: teks.trim() })),
      } satisfies CreatePenilaianRequest),
      toCreatedPenilaian,
    ),
  addSiswa: async (id: string, siswaIds: string[]) =>
    mapResult(
      await api.post<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}/siswa`, {
        siswa: siswaIds.map((siswaId) => ({ siswa_id: siswaId })),
      } satisfies TambahSiswaPertemuanRequest),
      toPertemuanDetail,
    ),
  addSiswaTutor: async (id: string, siswaIds: string[]) =>
    mapResult(
      await api.post<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}/siswa`, {
        siswa: siswaIds.map((siswaId) => ({ siswa_id: siswaId })),
      } satisfies TambahSiswaPertemuanRequest),
      toTutorPertemuanDetail,
    ),
  updateSiswa: async (id: string, siswaId: string, input: EditSiswaPertemuanInput) =>
    mapResult(
      await api.patch<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/siswa/${encodeURIComponent(siswaId)}`,
        {
          ...(input.biayaTambahan !== undefined && { biaya_tambahan: Number(input.biayaTambahan) }),
          catatan: input.catatan.trim() || null,
        } satisfies UpdateSiswaPertemuanRequest,
      ),
      toPertemuanDetail,
    ),
  updateTutor: async (id: string, tutorId: string, input: EditTutorPertemuanInput) =>
    mapResult(
      await api.patch<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/tutor/${encodeURIComponent(tutorId)}`,
        {
          honor: toHonor(input.honor),
          honor_tambahan: Number(input.honorTambahan),
        } satisfies UpdateTutorPertemuanRequest,
      ),
      toPertemuanDetail,
    ),
  addTutor: async (id: string, tutor: TutorHonorInput[]) =>
    mapResult(
      await api.post<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}/tutor`, {
        tutor: tutor.map((item) => ({ tutor_id: item.tutorId, honor: toHonor(item.honor) })),
      } satisfies TambahTutorPertemuanRequest),
      toPertemuanDetail,
    ),
  removeTutor: async (id: string, tutorId: string) =>
    mapResult(
      await api.delete<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/tutor/${encodeURIComponent(tutorId)}`,
      ),
      toPertemuanDetail,
    ),
  removeSiswa: async (id: string, siswaId: string) =>
    mapResult(
      await api.delete<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/siswa/${encodeURIComponent(siswaId)}`,
      ),
      toPertemuanDetail,
    ),
  removeSiswaTutor: async (id: string, siswaId: string) =>
    mapResult(
      await api.delete<PertemuanDetailResponse>(
        `/pertemuan/${encodeURIComponent(id)}/siswa/${encodeURIComponent(siswaId)}`,
      ),
      toTutorPertemuanDetail,
    ),
  updateMateri: async (id: string, materiIds: string[], baru: MateriBaruInput | null = null) =>
    mapResult(
      await api.put<PertemuanMateriResponse[]>(`/pertemuan/${encodeURIComponent(id)}/materi`, {
        materi_ids: materiIds.map(Number),
        ...(baru && { materi_baru: toMateriBaruRequest(baru) }),
      } satisfies UpdateMateriPertemuanRequest),
      (materi) => materi.map(toPertemuanMateri),
    ),
  detail: async (id: string) =>
    toPertemuanDetail(await api.get<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}`)),
  detailTutor: async (id: string) =>
    toTutorPertemuanDetail(await api.get<PertemuanDetailResponse>(`/pertemuan/${encodeURIComponent(id)}`)),
  create: async (input: PertemuanInput): Promise<ApiResult<CreatedPertemuan>> =>
    mapResult(
      await api.post<CreatePertemuanResponse>('/pertemuan', toCreatePertemuanRequest(input)),
      toCreatedPertemuan,
    ),
  createTutor: async (input: TutorPertemuanInput): Promise<ApiResult<CreatedPertemuan>> =>
    mapResult(
      await api.post<CreateTutorPertemuanResponse>('/pertemuan', toCreateTutorPertemuanRequest(input)),
      toCreatedPertemuan,
    ),
  list: async (params: PertemuanListParams) =>
    toPertemuanList(await api.get<PertemuanListResponse>(`/pertemuan?${toPertemuanQuery(params)}`)),
  listByTutor: async (tutorId: string, params: PertemuanListParams) =>
    toPertemuanList(
      await api.get<PertemuanListResponse>(
        `/tutoring/pertemuan/${encodeURIComponent(tutorId)}?${toPertemuanQuery(params)}`,
      ),
    ),
}
