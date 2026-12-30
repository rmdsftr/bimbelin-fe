export type RingkasanResponse = {
  jadwal_hari_ini: number
  jadwal_mendatang: number
  pertemuan_selesai_bulan_ini: number
}

export type TindakLanjutResponse = {
  pertemuan_belum_selesai: number
  pertemuan_belum_ditagih: number
  honor_belum_diisi: number
  honor_belum_diproses: number
  tagihan_draft: number
  honor_draft: number
}

export type TindakLanjutTutorResponse = {
  materi_belum_diisi: number
  absensi_belum_diisi: number
  penilaian_belum_lengkap: number
  dokumentasi_belum_ada: number
  siap_diselesaikan: number
}

export type HonorTutorResponse = {
  bulan: string
  honor_diterima: string
  honor_belum_dibayar: string
}

export type KeuanganResponse = {
  bulan: string
  uang_masuk: string
  uang_keluar: string
  pendapatan_owner: string
  bagi_hasil_owner: string
  honor_owner: string
  sisa_tagihan: string
  sisa_honor: string
}

export type GrafikResponse = {
  bulan: string
  uang_masuk: string
  uang_keluar: string
}[]

export type JadwalItemResponse = {
  pertemuan_id: string
  status: 'terjadwal' | 'selesai'
  tanggal: string
  jam_mulai: string
  jam_selesai: string
  lokasi: string
  siswa: { siswa_id: string; nama_siswa: string }[]
}

export type JadwalResponse = {
  hari_ini: JadwalItemResponse[]
  mendatang: JadwalItemResponse[]
}
