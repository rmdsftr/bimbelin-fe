export type NarasiRequest = {
  siswa_id: string
  periode_mulai?: string
  periode_selesai?: string
  pertemuan_siswa_ids: string[]
}

export type CreateLaporanRequest = NarasiRequest & {
  narasi: string
}

export type UpdateLaporanRequest = {
  narasi?: string
  periode_mulai?: string
  periode_selesai?: string
}

export type UpdateLaporanStatusRequest = {
  status: 'final'
}

export type NilaiPertemuanResponse = {
  pertemuan_siswa_id: string
  tanggal: string
  rata_nilai: number | null
}

export type NarasiNilaiEvent = {
  pertemuan: NilaiPertemuanResponse[]
}

export type NarasiTeksEvent = {
  teks: string
}

export type NarasiSelesaiEvent = {
  narasi: string
}

export type LaporanResponse = {
  laporan_id: string
  siswa: {
    siswa_id: string
    nama_siswa: string
  }
  mapel_id: number
  nama_mapel: string
  periode_mulai: string
  periode_selesai: string
  status: 'draft' | 'final'
  narasi: string
  dibuat_oleh: {
    user_id: string
    nama: string
  } | null
  created_at: string
  pertemuan: (NilaiPertemuanResponse & {
    pertemuan_id: string
    jam_mulai: string
    jam_selesai: string
  })[]
}

export type LaporanListResponse = {
  items: LaporanResponse[]
  total: number
  page: number
  page_size: number
}
