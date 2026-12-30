export type CalonTagihanPertemuan = {
  id: string
  pertemuanId: string
  mapel: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  tarif: number
  biayaTambahan: number
  jumlah: number
}

export type CalonTagihan = {
  siswaId: string
  nama: string
  jumlahPertemuan: number
  subtotal: number
  pertemuan: CalonTagihanPertemuan[]
}

export type CalonTagihanList = {
  items: CalonTagihan[]
  total: number
}

export type CalonTagihanParams = {
  search: string
  page: number
  pageSize: number
}

export type CreateTagihanInput = {
  siswaId: string
  pertemuanSiswaIds: string[]
  diskon: string
  catatan: string
}

export type TagihanStatus = 'draft' | 'final'

export type StatusPembayaran = 'belum' | 'sebagian' | 'lunas'

export type TagihanUrutan = 'desc' | 'asc'

export type Tagihan = {
  id: string
  nomor: string
  tanggal: string
  status: TagihanStatus
  statusPembayaran: StatusPembayaran
  namaSiswa: string
  total: number
  jumlahItem: number
}

export type TagihanList = {
  items: Tagihan[]
  total: number
}

export type TagihanListParams = {
  search: string
  status?: TagihanStatus
  statusPembayaran?: StatusPembayaran
  tanggalDari?: string
  tanggalSampai?: string
  urutan: TagihanUrutan
  page: number
  pageSize: number
}

export type TagihanItem = {
  id: string
  pertemuanId: string
  mapel: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  tarif: number
  biayaTambahan: number
  jumlah: number
}

export type Pembayaran = {
  id: string
  tanggalBayar: string
  jumlah: number
  catatan: string | null
  dicatatOleh: string | null
}

export type TagihanDetail = {
  id: string
  nomor: string
  tanggal: string
  status: TagihanStatus
  statusPembayaran: StatusPembayaran
  siswa: {
    id: string
    nama: string
    namaWali: string | null
    noHpWali: string | null
    emailWali: string | null
  }
  subtotal: number
  diskon: number
  total: number
  terbayar: number
  sisa: number
  catatan: string | null
  dibuatOleh: string | null
  item: TagihanItem[]
  pembayaran: Pembayaran[]
}

export type EditTagihanInput = {
  diskon?: string
  catatan: string
}

export type CatatPembayaranInput = {
  jumlah: string
  tanggalBayar: string
  catatan: string
}

export type CalonHonorPertemuan = {
  id: string
  pertemuanId: string
  mapel: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  honor: number
  honorTambahan: number
  jumlah: number
}

export type CalonHonor = {
  tutorId: string
  nama: string
  jumlahPertemuan: number
  subtotal: number
  pertemuan: CalonHonorPertemuan[]
}

export type CalonHonorList = {
  items: CalonHonor[]
  total: number
}

export type CalonHonorParams = CalonTagihanParams

export type Honor = {
  id: string
  nomor: string
  tanggal: string
  status: TagihanStatus
  statusPembayaran: StatusPembayaran
  namaTutor: string
  total: number
  jumlahItem: number
}

export type HonorList = {
  items: Honor[]
  total: number
}

export type HonorListParams = TagihanListParams

export type CreateHonorInput = {
  tutorId: string
  pertemuanTutorIds: string[]
  penyesuaian: string
  catatan: string
}

export type HonorItem = {
  id: string
  pertemuanId: string
  mapel: string
  tanggal: string
  jamMulai: string
  jamSelesai: string
  honor: number
  honorTambahan: number
  jumlah: number
}

export type HonorDetail = {
  id: string
  nomor: string
  tanggal: string
  status: TagihanStatus
  statusPembayaran: StatusPembayaran
  tutor: {
    id: string
    nama: string
    noHp: string | null
    namaBank: string | null
    noRekening: string | null
  }
  subtotal: number
  penyesuaian: number
  total: number
  terbayar: number
  sisa: number
  catatan: string | null
  dibuatOleh: string | null
  item: HonorItem[]
  pembayaran: PembayaranHonor[]
}

export type PembayaranHonor = Pembayaran & {
  buktiUrl: string | null
}

export type CatatPembayaranHonorInput = CatatPembayaranInput & {
  bukti: File | null
}

export type EditHonorInput = {
  penyesuaian?: string
  catatan: string
}
