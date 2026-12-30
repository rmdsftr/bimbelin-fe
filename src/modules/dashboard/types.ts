export type Ringkasan = {
  jadwalHariIni: number
  jadwalMendatang: number
  pertemuanSelesaiBulanIni: number
}

export type TindakLanjut = {
  pertemuanBelumSelesai: number
  pertemuanBelumDitagih: number
  honorBelumDiisi: number
  honorBelumDiproses: number
  tagihanDraft: number
  honorDraft: number
}

export type TindakLanjutTutor = {
  materiBelumDiisi: number
  absensiBelumDiisi: number
  penilaianBelumLengkap: number
  dokumentasiBelumAda: number
  siapDiselesaikan: number
}

export type HonorTutor = {
  diterima: number
  belumDibayar: number
}

export type Keuangan = {
  uangMasuk: number
  uangKeluar: number
  pendapatanOwner: number
  bagiHasilOwner: number
  honorOwner: number
  sisaTagihan: number
  sisaHonor: number
}

export type ArusKasBulanan = {
  bulan: string
  masuk: number
  keluar: number
}

export type JadwalItem = {
  pertemuanId: string
  status: 'terjadwal' | 'selesai'
  tanggal: string
  jamMulai: string
  jamSelesai: string
  lokasi: string
  siswa: string[]
}

export type Jadwal = {
  hariIni: JadwalItem[]
  mendatang: JadwalItem[]
}
