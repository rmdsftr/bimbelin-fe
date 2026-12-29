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
  tutor: { tutor_id: string; honor: number | null }[]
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
  bagi_hasil_tutor: string | null
  bagi_hasil_owner: string | null
  siswa: { id: string; siswa_id: string; nama_siswa: string; tarif: string }[]
  tutor: { id: string; tutor_id: string; nama_tutor: string; honor: string | null }[]
  created_at: string
}

export type CreateTutorPertemuanRequest = Omit<CreatePertemuanRequest, 'tutor'>

export type CreateTutorPertemuanResponse = Omit<
  CreatePertemuanResponse,
  'total_pertemuan' | 'bagi_hasil_tutor' | 'bagi_hasil_owner' | 'siswa' | 'tutor'
> & {
  siswa: { id: string; siswa_id: string; nama_siswa: string }[]
}

export type PertemuanMateriResponse = {
  materi_id: number
  topik: string
  deskripsi: string | null
  urutan: number
}

export type TambahTutorPertemuanRequest = {
  tutor: { tutor_id: string; honor: number | null }[]
}

export type TambahSiswaPertemuanRequest = {
  siswa: { siswa_id: string }[]
}

export type UpdateSiswaPertemuanRequest = {
  biaya_tambahan?: number
  catatan: string | null
}

export type UpdateTutorPertemuanRequest = {
  honor: number | null
  honor_tambahan: number
}

export type UpdatePertemuanRequest = Partial<
  Pick<CreatePertemuanRequest, 'tanggal' | 'jam_mulai' | 'durasi_menit' | 'lokasi'> & { catatan: string | null }
>

export type UpdateStatusPertemuanRequest = {
  status: Exclude<PertemuanStatusResponse, 'terjadwal'>
}

export type UpdateMateriPertemuanRequest = {
  materi_ids: number[]
  materi_baru?: { jenjang_id: number; topik: string; deskripsi: string | null }
}

export type PertemuanProgresResponse = {
  materi: boolean
  komponen_penilaian: { sudah: number; total: number }
  absensi: boolean
  absensi_at: string | null
  penilaian_siswa: { sudah: number; total: number }
  dokumentasi: number
}

export type DokumentasiResponse = {
  dokumentasi_id: string
  url: string
  keterangan: string | null
  pengunggah: { user_id: string; nama: string }
  created_at: string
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
    total_pertemuan?: string
    bagi_hasil_tutor?: string | null
    bagi_hasil_owner?: string | null
    dibuat_oleh: { user_id: string; nama: string } | null
    diperbarui_pada: string
  }
  progres: PertemuanProgresResponse
  siswa: {
    pertemuan_siswa_id: string
    siswa_id: string
    nama_siswa: string
    jenjang_id: number
    kehadiran: boolean
    durasi_tambahan: number
    tarif?: string
    biaya_tambahan?: string
    catatan: string | null
  }[]
  tutor: {
    pertemuan_tutor_id: string
    tutor_id: string
    nama_tutor: string
    honor?: string | null
    honor_tambahan?: string
    total_honor?: string | null
  }[]
  materi: PertemuanMateriResponse[]
  dokumentasi: DokumentasiResponse[]
}

export type CreatePenilaianRequest = {
  pertemuan_siswa_id: string
  tutor_id: string
  komponen: { materi_id: number; komponen: string }[]
}

export type PenilaianResponse = {
  penilaian_id: string
  pertemuan_siswa_id: string
  tutor_id: string
  catatan_tutor: string | null
  status: string
  created_at: string
  updated_at: string
  komponen: {
    komponen_id: string
    urutan: number
    materi_id: number
    topik_materi: string
    komponen: string
    capaian_siswa: string | null
    nilai: number | null
  }[]
}

export type PenilaianTutorResponse = {
  penilaian_id: string
  tutor_id: string
  nama_tutor: string
  catatan_tutor: string | null
  status: string
  komponen: {
    id: string
    penilaian_id: string
    urutan: number
    materi_id: number
    topik_materi: string
    komponen: string
    capaian_siswa: string | null
    nilai: number | null
  }[]
}

export type PenilaianPertemuanResponse = {
  pertemuan_siswa_id: string
  siswa_id: string
  nama_siswa: string
  kehadiran: boolean
  durasi_tambahan: number
  penilaian: PenilaianTutorResponse[]
}[]

export type UpdateKehadiranRequest = {
  kehadiran: { siswa_id: string; status_hadir: boolean; durasi_tambahan: number }[]
}

export type UpdatePenilaianSiswaRequest = {
  catatan_tutor: string | null
  komponen: { komponen_id: string; capaian_siswa: string | null; nilai: number | null }[]
}

export type UpdateKomponenPenilaianRequest = {
  komponen_ids: string[]
}

export type RiwayatPenilaianSiswaResponse = {
  items: {
    pertemuan_siswa_id: string
    pertemuan_id: string
    tanggal: string
    jam_mulai: string
    jam_selesai: string
    mapel_id: number
    nama_mapel: string
    sudah_dilaporkan: boolean
    penilaian: {
      penilaian_id: string
      tutor_id: string
      nama_tutor: string
      catatan_tutor: string | null
      created_at: string
      updated_at: string
      materi: {
        materi_id: number
        topik: string
        komponen: {
          komponen_id: string
          urutan: number
          komponen: string
          capaian_siswa: string | null
          nilai: number | null
        }[]
      }[]
    }[]
  }[]
  total: number
  page: number
  page_size: number
}
