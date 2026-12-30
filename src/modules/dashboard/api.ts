import { api } from '@/shared/api'
import type {
  GrafikResponse,
  HonorTutorResponse,
  JadwalItemResponse,
  JadwalResponse,
  KeuanganResponse,
  RingkasanResponse,
  TindakLanjutResponse,
  TindakLanjutTutorResponse,
} from './dto'
import type {
  ArusKasBulanan,
  HonorTutor,
  Jadwal,
  JadwalItem,
  Keuangan,
  Ringkasan,
  TindakLanjut,
  TindakLanjutTutor,
} from './types'

const toRingkasan = (dto: RingkasanResponse): Ringkasan => ({
  jadwalHariIni: dto.jadwal_hari_ini,
  jadwalMendatang: dto.jadwal_mendatang,
  pertemuanSelesaiBulanIni: dto.pertemuan_selesai_bulan_ini,
})

const toJadwalItem = (dto: JadwalItemResponse): JadwalItem => ({
  pertemuanId: dto.pertemuan_id,
  status: dto.status,
  tanggal: dto.tanggal,
  jamMulai: dto.jam_mulai,
  jamSelesai: dto.jam_selesai,
  lokasi: dto.lokasi,
  siswa: dto.siswa.map((siswa) => siswa.nama_siswa),
})

const toJadwal = (dto: JadwalResponse): Jadwal => ({
  hariIni: dto.hari_ini.map(toJadwalItem),
  mendatang: dto.mendatang.map(toJadwalItem),
})

const toTindakLanjut = (dto: TindakLanjutResponse): TindakLanjut => ({
  pertemuanBelumSelesai: dto.pertemuan_belum_selesai,
  pertemuanBelumDitagih: dto.pertemuan_belum_ditagih,
  honorBelumDiisi: dto.honor_belum_diisi,
  honorBelumDiproses: dto.honor_belum_diproses,
  tagihanDraft: dto.tagihan_draft,
  honorDraft: dto.honor_draft,
})

const toTindakLanjutTutor = (dto: TindakLanjutTutorResponse): TindakLanjutTutor => ({
  materiBelumDiisi: dto.materi_belum_diisi,
  absensiBelumDiisi: dto.absensi_belum_diisi,
  penilaianBelumLengkap: dto.penilaian_belum_lengkap,
  dokumentasiBelumAda: dto.dokumentasi_belum_ada,
  siapDiselesaikan: dto.siap_diselesaikan,
})

const toHonorTutor = (dto: HonorTutorResponse): HonorTutor => ({
  diterima: Number(dto.honor_diterima),
  belumDibayar: Number(dto.honor_belum_dibayar),
})

const toKeuangan = (dto: KeuanganResponse): Keuangan => ({
  uangMasuk: Number(dto.uang_masuk),
  uangKeluar: Number(dto.uang_keluar),
  pendapatanOwner: Number(dto.pendapatan_owner),
  bagiHasilOwner: Number(dto.bagi_hasil_owner),
  honorOwner: Number(dto.honor_owner),
  sisaTagihan: Number(dto.sisa_tagihan),
  sisaHonor: Number(dto.sisa_honor),
})

const toArusKas = (dto: GrafikResponse): ArusKasBulanan[] =>
  dto.map((item) => ({
    bulan: item.bulan,
    masuk: Number(item.uang_masuk),
    keluar: Number(item.uang_keluar),
  }))

export const dashboardApi = {
  ringkasan: async () => toRingkasan(await api.get<RingkasanResponse>('/dashboard/ringkasan')),
  jadwal: async () => toJadwal(await api.get<JadwalResponse>('/dashboard/jadwal')),
  tindakLanjut: async () => toTindakLanjut(await api.get<TindakLanjutResponse>('/dashboard/tindak-lanjut')),
  keuangan: async () => toKeuangan(await api.get<KeuanganResponse>('/dashboard/keuangan')),
  grafik: async () => toArusKas(await api.get<GrafikResponse>('/dashboard/grafik')),
  ringkasanTutor: async () => toRingkasan(await api.get<RingkasanResponse>('/dashboard/tutor/ringkasan')),
  jadwalTutor: async () => toJadwal(await api.get<JadwalResponse>('/dashboard/tutor/jadwal')),
  tindakLanjutTutor: async () =>
    toTindakLanjutTutor(await api.get<TindakLanjutTutorResponse>('/dashboard/tutor/tindak-lanjut')),
  honorTutor: async () => toHonorTutor(await api.get<HonorTutorResponse>('/dashboard/tutor/honor')),
}
