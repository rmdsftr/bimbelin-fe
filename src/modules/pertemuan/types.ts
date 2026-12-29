export type PertemuanStatus = 'terjadwal' | 'selesai' | 'batal'

export type Pertemuan = {
  id: string
  mapel: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  durasi: number
  status: PertemuanStatus
  tutor: string[]
  siswa: string[]
  lokasi: string
}

export type PertemuanListParams = {
  search: string
  status: PertemuanStatus[]
  urutan: 'asc' | 'desc'
  mapelId?: string
  honorKosong?: boolean
  tanggalDari?: string
  tanggalSampai?: string
  page: number
  pageSize: number
}

export type PertemuanList = {
  items: Pertemuan[]
  total: number
}

export type EditSiswaPertemuanInput = {
  biayaTambahan?: string
  catatan: string
}

export type EditTutorPertemuanInput = {
  honor: string
  honorTambahan: string
}

export type TutorHonorInput = {
  tutorId: string
  honor: string
}

export type PertemuanInput = {
  siswaIds: string[]
  mapelId: string
  tutor: TutorHonorInput[]
  tanggal: string
  jamMulai: string
  durasi: string
  lokasi: string
  catatan: string
}

export type TutorPertemuanInput = Omit<PertemuanInput, 'tutor'>

export type JadwalPertemuanInput = Pick<PertemuanInput, 'tanggal' | 'jamMulai' | 'durasi' | 'lokasi' | 'catatan'>

export type CreatedPertemuan = {
  id: string
  mapel: string
}

export type PertemuanSiswa = {
  id: string
  siswaId: string
  nama: string
  jenjangId: string
  hadir: boolean
  durasiTambahan: number
  tarif: number
  biayaTambahan: number
  catatan: string
}

export type PertemuanTutor = {
  id: string
  tutorId: string
  nama: string
  honor: number | null
  honorTambahan: number
  totalHonor: number | null
}

export type PertemuanMateri = {
  id: string
  topik: string
  deskripsi: string
}

export type MateriBaruInput = {
  topik: string
  jenjangId: string
  deskripsi: string
}

export type TutorPertemuanSiswa = Pick<
  PertemuanSiswa,
  'id' | 'siswaId' | 'nama' | 'jenjangId' | 'hadir' | 'durasiTambahan' | 'catatan'
>

export type TutorPertemuanTutor = {
  id: string
  tutorId: string
  nama: string
  honor: number | null
  honorTambahan: number | null
  totalHonor: number | null
}

export type PertemuanProgres = {
  materi: boolean
  komponenPenilaian: { sudah: number; total: number }
  absensi: boolean
  absensiAt: string | null
  penilaianSiswa: { sudah: number; total: number }
  dokumentasi: number
}

export type PertemuanDetail = {
  id: string
  mapelId: string
  mapel: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  durasi: number
  status: PertemuanStatus
  lokasi: string
  catatan: string
  totalPertemuan: number
  bagiHasilTutor: number | null
  bagiHasilOwner: number | null
  dibuatOleh: string
  diperbaruiPada: string
  siswa: PertemuanSiswa[]
  tutor: PertemuanTutor[]
  materi: PertemuanMateri[]
  progres: PertemuanProgres
  dokumentasi: Dokumentasi[]
}

export type JadwalPertemuan = Pick<
  PertemuanDetail,
  'id' | 'tanggal' | 'jamMulai' | 'jamSelesai' | 'durasi' | 'lokasi' | 'catatan' | 'diperbaruiPada'
>

export type TutorPertemuanDetail = Omit<
  PertemuanDetail,
  'totalPertemuan' | 'bagiHasilTutor' | 'bagiHasilOwner' | 'siswa' | 'tutor'
> & {
  siswa: TutorPertemuanSiswa[]
  tutor: TutorPertemuanTutor[]
}

export type KomponenPenilaianInput = {
  tutorId: string
  materiId: string
  komponen: string[]
}

export type PenilaianKomponen = {
  id: string
  urutan: number
  materiId: string
  topikMateri: string
  komponen: string
  capaianSiswa: string | null
  nilai: string | null
}

export type PenilaianTutor = {
  id: string
  tutorId: string
  namaTutor: string
  catatanTutor: string
  status: string
  komponen: PenilaianKomponen[]
}

export type CreatedPenilaian = Omit<PenilaianTutor, 'namaTutor'>

export type PenilaianSiswa = {
  pertemuanSiswaId: string
  siswaId: string
  nama: string
  hadir: boolean
  durasiTambahan: number
  penilaian: PenilaianTutor[]
}

export type Dokumentasi = {
  id: string
  url: string
  keterangan: string
  pengunggahId: string
  pengunggah: string
  createdAt: string
}

export type FotoDokumentasi = {
  id: number
  file: File
  keterangan: string
  ditolak?: string
}

export type KehadiranInput = {
  siswaId: string
  hadir: boolean
  durasiTambahan: string
}

export type IsiPenilaianInput = {
  catatan: string
  komponen: { id: string; capaianSiswa: string; nilai: string }[]
}

export type RiwayatPenilaianParams = {
  mapelId?: string
  tanggalDari?: string
  tanggalSampai?: string
  urutan: 'asc' | 'desc'
  page: number
  pageSize: number
}

export type RiwayatPenilaianTutor = {
  id: string
  tutorId: string
  namaTutor: string
  catatanTutor: string
  komponen: PenilaianKomponen[]
}

export type RiwayatPenilaian = {
  pertemuanSiswaId: string
  pertemuanId: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  mapelId: string
  mapel: string
  sudahDilaporkan: boolean
  penilaian: RiwayatPenilaianTutor[]
}

export type RiwayatPenilaianList = {
  items: RiwayatPenilaian[]
  total: number
}
