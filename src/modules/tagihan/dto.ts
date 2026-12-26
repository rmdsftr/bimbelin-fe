export type CalonTagihanResponse = {
  items: {
    siswa_id: string
    nama_siswa: string
    jumlah_pertemuan: number
    subtotal: string
    pertemuan: {
      pertemuan_siswa_id: string
      pertemuan_id: string
      mapel_id: number
      nama_mapel: string
      tanggal: string
      jam_mulai: string
      jam_selesai: string
      tarif: string
      biaya_tambahan: string
      jumlah: string
    }[]
  }[]
  total: number
  page: number
  page_size: number
}

export type CreateTagihanRequest = {
  siswa_id: string
  pertemuan_siswa_ids: string[]
  diskon: number
  catatan: string | null
}

export type TagihanResponse = {
  tagihan_id: string
  nomor: string
  tanggal: string
  status: TagihanStatusResponse
  siswa: {
    siswa_id: string
    nama_siswa: string
    nama_wali: string | null
    no_hp_wali: string | null
    email_wali: string | null
  }
  subtotal: string
  diskon: string
  total: string
  terbayar: string
  sisa: string
  status_pembayaran: StatusPembayaranResponse
  catatan: string | null
  dibuat_oleh: { user_id: string; nama: string } | null
  created_at: string
  updated_at: string
  item: {
    tagihan_item_id: string
    pertemuan_siswa_id: string
    pertemuan_id: string
    mapel_id: number
    nama_mapel: string
    tanggal: string
    jam_mulai: string
    jam_selesai: string
    tarif: string
    biaya_tambahan: string
    jumlah: string
  }[]
  pembayaran: {
    pembayaran_id: string
    tanggal_bayar: string
    jumlah: string
    catatan: string | null
    dicatat_oleh: { user_id: string; nama: string } | null
    created_at: string
  }[]
}

export type TagihanStatusResponse = 'draft' | 'final'

export type StatusPembayaranResponse = 'belum' | 'sebagian' | 'lunas'

export type TagihanListResponse = {
  items: {
    tagihan_id: string
    nomor: string
    tanggal: string
    status: TagihanStatusResponse
    siswa: { siswa_id: string; nama_siswa: string }
    subtotal: string
    diskon: string
    total: string
    terbayar: string
    sisa: string
    status_pembayaran: StatusPembayaranResponse
    jumlah_item: number
    created_at: string
  }[]
  total: number
  page: number
  page_size: number
}

export type UpdateTagihanStatusRequest = { status: 'final' }

export type UpdateTagihanRequest = {
  diskon?: number
  catatan: string | null
}

export type TambahItemTagihanRequest = { pertemuan_siswa_ids: string[] }

export type CatatPembayaranRequest = {
  tagihan_id: string
  jumlah: number
  tanggal_bayar?: string
  catatan: string | null
}
