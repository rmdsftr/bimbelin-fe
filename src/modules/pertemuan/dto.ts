export type PertemuanStatusResponse = 'terjadwal' | 'selesai' | 'batal'

export type PertemuanResponse = {
  pertemuan_id: string
  status: PertemuanStatusResponse
  catatan: string | null
  mapel_id: number
  nama_mapel: string
  lokasi: string
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  durasi_menit: number
  tutor: { tutor_id: string; nama_tutor: string }[]
  siswa: { siswa_id: string; nama_siswa: string }[]
}

export type PertemuanListResponse = {
  items: PertemuanResponse[]
  total: number
  page: number
  page_size: number
}

export type CreatePertemuanRequest = {
  mapel_id: number
  siswa: { siswa_id: string }[]
  tutor: { tutor_id: string; honor: number }[]
  tanggal: string
  jam_mulai: string
  durasi_menit: number
  lokasi: string
  catatan?: string
}

export type CreatePertemuanResponse = {
  id: string
  mapel_id: number
  nama_mapel: string
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  durasi_menit: number
  status: PertemuanStatusResponse
  lokasi: string
  catatan: string | null
  total_pertemuan: string
  bagi_hasil_tutor: string
  bagi_hasil_owner: string
  siswa: { id: string; siswa_id: string; nama_siswa: string; tarif: string }[]
  tutor: { id: string; tutor_id: string; nama_tutor: string; honor: string }[]
  created_at: string
}

export type PertemuanMateriResponse = {
  materi_id: number
  topik: string
  deskripsi: string | null
  urutan: number
  tujuan: { tujuan_id: number; tujuan_materi: string; urutan: number }[]
}

export type TambahTutorPertemuanRequest = {
  tutor: { tutor_id: string; honor: number }[]
}

export type TambahSiswaPertemuanRequest = {
  siswa: { siswa_id: string }[]
}

export type UpdateSiswaPertemuanRequest = {
  kehadiran: boolean
  biaya_tambahan?: number
  catatan: string | null
}

export type UpdateTutorPertemuanRequest = {
  honor: number
  honor_tambahan: number
}

export type UpdateMateriPertemuanRequest = {
  materi_ids: number[]
}

export type PertemuanDetailResponse = {
  pertemuan: {
    pertemuan_id: string
    mapel_id: number
    nama_mapel: string
    tanggal: string
    jam_mulai: string
    jam_selesai: string
    durasi_menit: number
    status: PertemuanStatusResponse
    lokasi: string
    catatan: string | null
    total_pertemuan: string
    bagi_hasil_tutor: string
    bagi_hasil_owner: string
    dibuat_oleh: { user_id: string; nama: string } | null
    diperbarui_pada: string
  }
  siswa: {
    pertemuan_siswa_id: string
    siswa_id: string
    nama_siswa: string
    kehadiran: boolean
    tarif: string
    biaya_tambahan: string
    catatan: string | null
  }[]
  tutor: {
    pertemuan_tutor_id: string
    tutor_id: string
    nama_tutor: string
    honor: string
    honor_tambahan: string
    total_honor: string
  }[]
  materi: PertemuanMateriResponse[]
}
