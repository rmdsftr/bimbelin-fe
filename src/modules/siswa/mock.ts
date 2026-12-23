import type { ListSiswaParams, SiswaListResponse, SiswaResponse, SiswaSummaryResponse } from './dto'

const siswa = (
  siswa_id: string,
  nama: string,
  jenjang: string,
  kelas: string,
  sekolah: string,
  status: SiswaResponse['status'] = 'aktif',
): SiswaResponse => ({ siswa_id, nama, jenjang, kelas, sekolah, status })

const siswaRows: SiswaResponse[] = [
  siswa('sw-1', 'Aditya Pratama', 'SD', '4', 'SD Negeri 1 Medan'),
  siswa('sw-2', 'Bunga Lestari', 'SD', '5', 'SD Negeri 1 Medan'),
  siswa('sw-3', 'Citra Ayu Ningsih', 'SD', '6', 'SD Methodist 2'),
  siswa('sw-4', 'Dimas Saputra', 'SD', '3', 'SD Swasta Harapan', 'nonaktif'),
  siswa('sw-5', 'Elisa Marpaung', 'SD', '6', 'SD Methodist 2'),
  siswa('sw-6', 'Fajar Nugroho', 'SD', '5', 'SD Negeri 060843'),
  siswa('sw-7', 'Gita Rahmawati', 'SD', '4', 'SD Swasta Harapan'),
  siswa('sw-8', 'Hafiz Ramadhan', 'SMP', '7', 'SMP Negeri 1 Medan'),
  siswa('sw-9', 'Intan Permata Sari', 'SMP', '8', 'SMP Negeri 1 Medan'),
  siswa('sw-10', 'Joshua Simanjuntak', 'SMP', '9', 'SMP Methodist 1'),
  siswa('sw-11', 'Kevin Wijaya', 'SMP', '9', 'SMP Sutomo 1', 'nonaktif'),
  siswa('sw-12', 'Larasati Putri', 'SMP', '7', 'SMP Swasta Harapan'),
  siswa('sw-13', 'Muhammad Rizky', 'SMP', '8', 'SMP Negeri 7 Medan'),
  siswa('sw-14', 'Nadia Hutapea', 'SMP', '9', 'SMP Methodist 1'),
  siswa('sw-15', 'Oktaviani Siregar', 'SMP', '8', 'SMP Sutomo 1'),
  siswa('sw-16', 'Putra Mahendra', 'SMA', '10', 'SMA Negeri 1 Medan'),
  siswa('sw-17', 'Qori Amelia', 'SMA', '11', 'SMA Negeri 1 Medan'),
  siswa('sw-18', 'Raka Firmansyah', 'SMA', '12', 'SMA Negeri 4 Medan', 'nonaktif'),
  siswa('sw-19', 'Salsabila Nasution', 'SMA', '12', 'SMA Sutomo 1'),
  siswa('sw-20', 'Timothy Hasibuan', 'SMA', '10', 'SMA Methodist 1'),
  siswa('sw-21', 'Uli Artha Sinaga', 'SMA', '11', 'SMA Methodist 1'),
  siswa('sw-22', 'Vania Gunawan', 'SMA', '11', 'SMA Sutomo 1'),
  siswa('sw-23', 'Wahyu Hidayat', 'SMA', '12', 'SMA Negeri 4 Medan'),
  siswa('sw-24', 'Yohana Situmorang', 'SMA', '10', 'SMA Negeri 1 Medan', 'nonaktif'),
  siswa('sw-25', 'Zaki Al Farizi', 'SMP', '7', 'SMP Negeri 7 Medan'),
]

export const mockSiswa = {
  listSiswa: async ({ search, jenjang, status, page, page_size }: ListSiswaParams): Promise<SiswaListResponse> => {
    const keyword = search?.toLowerCase()
    const filtered = siswaRows.filter(
      (row) =>
        (!jenjang || row.jenjang === jenjang) &&
        (!status || row.status === status) &&
        (!keyword || row.nama.toLowerCase().includes(keyword) || row.sekolah.toLowerCase().includes(keyword)),
    )
    const start = (page - 1) * page_size
    return { items: filtered.slice(start, start + page_size), total: filtered.length, page, page_size }
  },

  summarySiswa: async (): Promise<SiswaSummaryResponse> => ({
    total: siswaRows.length,
    total_aktif: siswaRows.filter((row) => row.status === 'aktif').length,
    total_sekolah: new Set(siswaRows.map((row) => row.sekolah)).size,
  }),
}
