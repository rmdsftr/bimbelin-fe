export type PertemuanStatus = 'terjadwal' | 'selesai' | 'batal'

export type Pertemuan = {
  id: string
  mapel: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  durasi: number
  status: PertemuanStatus
  tutor: string
  siswa: string
  lokasi: string
  catatan: string
}

export type PertemuanListParams = {
  search: string
  status: PertemuanStatus[]
  urutan: 'asc' | 'desc'
  mapelId?: string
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
  kehadiran: boolean
  biayaTambahan: string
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

export type CreatedPertemuan = {
  id: string
  mapel: string
}

export type PertemuanSiswa = {
  id: string
  siswaId: string
  nama: string
  hadir: boolean
  tarif: number
  biayaTambahan: number
  catatan: string
}

export type PertemuanTutor = {
  id: string
  tutorId: string
  nama: string
  honor: number
  honorTambahan: number
  totalHonor: number
}

export type PertemuanMateri = {
  id: string
  topik: string
  deskripsi: string
  tujuan: { id: string; teks: string }[]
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
  bagiHasilTutor: number
  bagiHasilOwner: number
  dibuatOleh: string
  diperbaruiPada: string
  siswa: PertemuanSiswa[]
  tutor: PertemuanTutor[]
  materi: PertemuanMateri[]
}
