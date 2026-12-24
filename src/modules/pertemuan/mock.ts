import type { ListPertemuanParams, PertemuanListResponse, PertemuanResponse } from './dto'

const pertemuan = (
  id: string,
  nama_mapel: string,
  tanggal: string,
  jam_mulai: string,
  durasi_menit: number,
  status: PertemuanResponse['status'],
  nama_tutor: string,
  nama_siswa: string,
  lokasi: string,
  catatan: string | null = null,
): PertemuanResponse => ({
  id,
  nama_mapel,
  tanggal,
  jam_mulai,
  durasi_menit,
  status,
  nama_tutor,
  nama_siswa,
  lokasi,
  catatan,
})

const rows: PertemuanResponse[] = [
  pertemuan('pt-1', 'Matematika', '2026-12-14', '15:00', 90, 'selesai', 'Rina Hutagalung', 'Aditya Pratama', 'Rumah siswa, Medan Petisah', 'Latihan pecahan campuran, PR halaman 42.'),
  pertemuan('pt-2', 'Bahasa Inggris', '2026-12-14', '16:30', 60, 'selesai', 'Kevin Tanoto', 'Bunga Lestari', 'Online (Google Meet)'),
  pertemuan('pt-3', 'Fisika', '2026-12-15', '19:00', 90, 'batal', 'Andi Siregar', 'Putra Mahendra', 'Rumah siswa, Medan Baru', 'Dibatalkan karena siswa sakit.'),
  pertemuan('pt-4', 'IPA', '2026-12-16', '14:00', 60, 'selesai', 'Rina Hutagalung', 'Citra Ayu Ningsih', 'Kantor Bimbel.in'),
  pertemuan('pt-5', 'Matematika', '2026-12-17', '16:00', 90, 'selesai', 'Dewi Sartika', 'Hafiz Ramadhan', 'Rumah siswa, Medan Maimun', 'Persiapan ulangan bab persamaan linear.'),
  pertemuan('pt-6', 'Kimia', '2026-12-18', '18:30', 120, 'selesai', 'Andi Siregar', 'Salsabila Nasution', 'Online (Zoom)', 'Stoikiometri sudah tuntas, lanjut termokimia.'),
  pertemuan('pt-7', 'Bahasa Indonesia', '2026-12-19', '10:00', 60, 'batal', 'Dewi Sartika', 'Gita Rahmawati', 'Rumah siswa, Medan Sunggal'),
  pertemuan('pt-8', 'Matematika', '2026-12-21', '15:00', 90, 'selesai', 'Rina Hutagalung', 'Aditya Pratama', 'Rumah siswa, Medan Petisah'),
  pertemuan('pt-9', 'Biologi', '2026-12-22', '19:00', 90, 'selesai', 'Maria Simbolon', 'Salsabila Nasution', 'Online (Google Meet)', 'Bahas soal UTBK tahun lalu.'),
  pertemuan('pt-10', 'Bahasa Inggris', '2026-12-23', '16:30', 60, 'selesai', 'Kevin Tanoto', 'Intan Permata Sari', 'Kantor Bimbel.in'),
  pertemuan('pt-11', 'Matematika', '2026-12-26', '09:00', 120, 'terjadwal', 'Dewi Sartika', 'Muhammad Rizky', 'Kantor Bimbel.in', 'Bawa buku paket dan kalkulator.'),
  pertemuan('pt-12', 'Fisika', '2026-12-28', '19:00', 90, 'terjadwal', 'Andi Siregar', 'Putra Mahendra', 'Rumah siswa, Medan Baru', 'Pengganti pertemuan 15 Desember.'),
  pertemuan('pt-13', 'Matematika', '2026-12-28', '15:00', 90, 'terjadwal', 'Rina Hutagalung', 'Aditya Pratama', 'Rumah siswa, Medan Petisah'),
  pertemuan('pt-14', 'IPA', '2026-12-29', '14:00', 60, 'terjadwal', 'Rina Hutagalung', 'Citra Ayu Ningsih', 'Kantor Bimbel.in'),
  pertemuan('pt-15', 'Bahasa Inggris', '2026-12-30', '16:30', 60, 'terjadwal', 'Kevin Tanoto', 'Bunga Lestari', 'Online (Google Meet)'),
  pertemuan('pt-16', 'Kimia', '2027-01-02', '18:30', 120, 'terjadwal', 'Andi Siregar', 'Salsabila Nasution', 'Online (Zoom)'),
  pertemuan('pt-17', 'Matematika', '2027-01-04', '15:00', 90, 'terjadwal', 'Rina Hutagalung', 'Aditya Pratama', 'Rumah siswa, Medan Petisah'),
  pertemuan('pt-18', 'Biologi', '2027-01-05', '19:00', 90, 'terjadwal', 'Maria Simbolon', 'Joshua Simanjuntak', 'Rumah siswa, Medan Amplas', 'Fokus materi sistem pencernaan.'),
  pertemuan('pt-19', 'Bahasa Indonesia', '2027-01-06', '10:00', 60, 'terjadwal', 'Dewi Sartika', 'Gita Rahmawati', 'Rumah siswa, Medan Sunggal'),
  pertemuan('pt-20', 'Matematika', '2027-01-07', '16:00', 90, 'terjadwal', 'Dewi Sartika', 'Hafiz Ramadhan', 'Rumah siswa, Medan Maimun'),
  pertemuan('pt-21', 'Fisika', '2027-01-08', '19:00', 90, 'batal', 'Andi Siregar', 'Timothy Hasibuan', 'Kantor Bimbel.in', 'Tutor berhalangan, jadwal ulang menyusul.'),
  pertemuan('pt-22', 'Bahasa Inggris', '2027-01-09', '13:00', 60, 'terjadwal', 'Kevin Tanoto', 'Intan Permata Sari', 'Kantor Bimbel.in'),
  pertemuan('pt-23', 'Matematika', '2027-01-11', '15:00', 90, 'terjadwal', 'Rina Hutagalung', 'Aditya Pratama', 'Rumah siswa, Medan Petisah'),
  pertemuan('pt-24', 'IPA', '2027-01-12', '14:00', 60, 'terjadwal', 'Rina Hutagalung', 'Citra Ayu Ningsih', 'Kantor Bimbel.in'),
]

export const mockPertemuan = {
  listPertemuan: async ({
    search,
    status,
    urutan = 'asc',
    mapel,
    tanggal_dari,
    tanggal_sampai,
    page,
    page_size,
  }: ListPertemuanParams): Promise<PertemuanListResponse> => {
    const keyword = search?.toLowerCase()
    const filtered = rows
      .filter(
        (row) =>
          (!status?.length || status.includes(row.status)) &&
          (!mapel || row.nama_mapel.toLowerCase() === mapel.toLowerCase()) &&
          (!tanggal_dari || row.tanggal >= tanggal_dari) &&
          (!tanggal_sampai || row.tanggal <= tanggal_sampai) &&
          (!keyword ||
            [row.nama_mapel, row.nama_siswa, row.nama_tutor].some((value) => value.toLowerCase().includes(keyword))),
      )
      .sort(
        (a, b) =>
          `${a.tanggal} ${a.jam_mulai}`.localeCompare(`${b.tanggal} ${b.jam_mulai}`) * (urutan === 'desc' ? -1 : 1),
      )
    const start = (page - 1) * page_size
    return { items: filtered.slice(start, start + page_size), total: filtered.length, page, page_size }
  },
}
