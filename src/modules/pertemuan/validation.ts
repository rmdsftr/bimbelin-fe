import type { Materi } from '@/modules/bahan-ajar'
import { samaTopik } from './materi-mirip'
import type {
  EditSiswaPertemuanInput,
  EditTutorPertemuanInput,
  IsiPenilaianInput,
  JadwalPertemuanInput,
  KehadiranInput,
  KomponenPenilaianInput,
  MateriBaruInput,
  PertemuanInput,
  TutorHonorInput,
  TutorPertemuanInput,
} from './types'

export const CATATAN_PERTEMUAN_MAX = 255
export const LOKASI_PERTEMUAN_MAX = 255
export const SISWA_PERTEMUAN_MAX = 50
export const TUTOR_PERTEMUAN_MAX = 10

const MENIT_SEHARI = 24 * 60

const toMenit = (jam: string) => {
  const [h, m] = jam.split(':').map(Number)
  return h * 60 + m
}

const toJam = (menit: number) =>
  [Math.floor(menit / 60), menit % 60].map((bagian) => String(bagian).padStart(2, '0')).join(':')

export const jamSelesaiPertemuan = (jamMulai: string, durasi: string) => {
  if (!jamMulai || Number(durasi) < 1) return null
  const selesai = toMenit(jamMulai) + Number(durasi)
  return selesai > MENIT_SEHARI ? null : toJam(selesai)
}

export type JadwalPertemuanErrors = Partial<Record<keyof JadwalPertemuanInput, string>>

export type TutorPertemuanErrors = JadwalPertemuanErrors & Partial<Record<'siswa' | 'mapelId', string>>

export type PertemuanErrors = TutorPertemuanErrors & Partial<Record<'tutor' | 'honor', string>>

const toSen = (value: number) => Math.round(value * 100)

const TOTAL_HONOR_MELEBIHI = 'Total honor tutor melebihi total tarif siswa'

const TOTAL_HONOR_MELEBIHI_PERTEMUAN = 'Total honor tutor melebihi total pertemuan'

const sumHonor = (tutor: TutorHonorInput[], start = 0) => tutor.reduce((sum, item) => sum + Number(item.honor), start)

const validateHonor = (tutor: TutorHonorInput[], totalTarif: number) => {
  if (toSen(sumHonor(tutor)) > toSen(totalTarif)) return TOTAL_HONOR_MELEBIHI
  return undefined
}

export const validateJadwalPertemuan = (input: JadwalPertemuanInput): JadwalPertemuanErrors => {
  const errors: JadwalPertemuanErrors = {}
  if (!input.tanggal) errors.tanggal = 'Tanggal wajib diisi'
  if (!input.jamMulai) errors.jamMulai = 'Jam mulai wajib diisi'
  if (!input.durasi) errors.durasi = 'Durasi wajib diisi'
  else if (Number(input.durasi) < 1) errors.durasi = 'Durasi minimal 1 menit'
  else if (input.jamMulai && toMenit(input.jamMulai) + Number(input.durasi) > MENIT_SEHARI)
    errors.durasi = 'Pertemuan tidak boleh melewati tengah malam'
  if (!input.lokasi.trim()) errors.lokasi = 'Lokasi wajib diisi'
  else if (input.lokasi.trim().length > LOKASI_PERTEMUAN_MAX) errors.lokasi = 'Lokasi maksimal 255 karakter'
  if (input.catatan.trim().length > CATATAN_PERTEMUAN_MAX) errors.catatan = 'Catatan maksimal 255 karakter'
  return errors
}

export const validateTutorPertemuan = (input: TutorPertemuanInput): TutorPertemuanErrors => {
  const errors: TutorPertemuanErrors = validateJadwalPertemuan(input)
  if (!input.siswaIds.length) errors.siswa = 'Siswa wajib dipilih'
  else if (input.siswaIds.length > SISWA_PERTEMUAN_MAX) errors.siswa = 'Maksimal 50 siswa per pertemuan'
  if (!input.mapelId) errors.mapelId = 'Mapel wajib dipilih'
  return errors
}

export const validatePertemuan = (input: PertemuanInput, totalTarif: number): PertemuanErrors => {
  const errors: PertemuanErrors = validateTutorPertemuan(input)
  if (!input.tutor.length) errors.tutor = 'Tutor wajib dipilih'
  else if (input.tutor.length > TUTOR_PERTEMUAN_MAX) errors.tutor = 'Maksimal 10 tutor per pertemuan'
  else errors.honor = validateHonor(input.tutor, totalTarif)
  return errors
}

export type MateriPertemuanErrors = Partial<Record<'materi' | 'topik' | 'jenjangId', string>>

export const MATERI_PERTEMUAN_MAX = 20

export const validateMateriPertemuan = (
  { pilihan, baru }: { pilihan: string[]; baru: MateriBaruInput | null },
  sudahAda: number,
  bahanAjar: Materi[],
): MateriPertemuanErrors => {
  const jumlah = pilihan.length + (baru ? 1 : 0)
  if (!jumlah) return { materi: 'Materi wajib dipilih' }

  const errors: MateriPertemuanErrors = {}
  if (sudahAda + jumlah > MATERI_PERTEMUAN_MAX) errors.materi = 'Maksimal 20 materi per pertemuan'
  if (!baru) return errors

  const sama = bahanAjar.find((item) => item.jenjangId === baru.jenjangId && samaTopik(item.topik, baru.topik))
  if (!baru.topik.trim()) errors.topik = 'Topik wajib diisi'
  else if (sama) errors.topik = `Topik ini sudah ada di bahan ajar ${sama.jenjang}, pilih dari daftar`
  if (!baru.jenjangId) errors.jenjangId = 'Jenjang wajib dipilih'
  return errors
}

export const hasErrors = (errors: Record<string, string | undefined>) => Object.values(errors).some(Boolean)

export type TambahSiswaPertemuanErrors = { siswa?: string }

export function validateTambahSiswaPertemuan(baru: number, total: number): TambahSiswaPertemuanErrors {
  if (baru === 0) return { siswa: 'Siswa wajib dipilih' }
  if (total > SISWA_PERTEMUAN_MAX) return { siswa: 'Maksimal 50 siswa per pertemuan' }
  return {}
}

export type TambahTutorPertemuanErrors = { tutor?: string; honor?: string }

export function validateTambahTutorPertemuan(
  tutor: TutorHonorInput[],
  existingCount: number,
  bagiHasilTutor: number,
  totalPertemuan: number,
): TambahTutorPertemuanErrors {
  if (!tutor.length) return { tutor: 'Tutor wajib dipilih' }
  if (existingCount + tutor.length > TUTOR_PERTEMUAN_MAX) return { tutor: 'Maksimal 10 tutor per pertemuan' }
  if (sumHonor(tutor) > 0 && toSen(sumHonor(tutor, bagiHasilTutor)) > toSen(totalPertemuan))
    return { honor: TOTAL_HONOR_MELEBIHI_PERTEMUAN }
  return {}
}

export type EditSiswaPertemuanErrors = { biayaTambahan?: string; catatan?: string }

export function validateEditSiswaPertemuan(input: EditSiswaPertemuanInput, tarif: number): EditSiswaPertemuanErrors {
  const { biayaTambahan, catatan } = input
  const errors: EditSiswaPertemuanErrors = {}
  if (biayaTambahan !== undefined) {
    if (biayaTambahan === '' || biayaTambahan === '-') errors.biayaTambahan = 'Biaya tambahan wajib diisi'
    else if (tarif + Number(biayaTambahan) < 0) errors.biayaTambahan = 'Potongan biaya melebihi tarif siswa'
  }
  if (catatan.trim().length > CATATAN_PERTEMUAN_MAX) errors.catatan = 'Catatan maksimal 255 karakter'
  return errors
}

export type EditTutorPertemuanErrors = { honor?: string; honorTambahan?: string }

export function validateEditTutorPertemuan(
  { honor, honorTambahan }: EditTutorPertemuanInput,
  currentTotalHonor: number,
  otherTotalHonor: number,
  totalPertemuan: number,
): EditTutorPertemuanErrors {
  const errors: EditTutorPertemuanErrors = {}
  if (honorTambahan === '' || honorTambahan === '-') return { honorTambahan: 'Honor tambahan wajib diisi' }
  const totalHonor = Number(honor) + Number(honorTambahan)
  if (toSen(totalHonor) < 0) errors.honorTambahan = 'Total honor tidak boleh minus'
  else if (
    toSen(totalHonor) > toSen(currentTotalHonor) &&
    toSen(otherTotalHonor + totalHonor) > toSen(totalPertemuan)
  )
    errors.honor = TOTAL_HONOR_MELEBIHI_PERTEMUAN
  return errors
}

export const KOMPONEN_PENILAIAN_MAX = 255

export type KomponenPenilaianErrors = { tutor?: string; materi?: string; komponen?: string }

export const KOMPONEN_PENILAIAN_COUNT_MAX = 50

export const validateKomponenPenilaian = ({
  tutorId,
  materiId,
  komponen,
}: KomponenPenilaianInput): KomponenPenilaianErrors => {
  const errors: KomponenPenilaianErrors = {}
  if (!tutorId) errors.tutor = 'Tutor wajib dipilih'
  if (!materiId) errors.materi = 'Materi wajib dipilih'
  if (!komponen.length) errors.komponen = 'Komponen penilaian wajib diisi'
  else if (komponen.length > KOMPONEN_PENILAIAN_COUNT_MAX)
    errors.komponen = `Komponen penilaian maksimal ${KOMPONEN_PENILAIAN_COUNT_MAX}`
  return errors
}

export const KETERANGAN_DOKUMENTASI_MAX = 255
export const FOTO_DOKUMENTASI_MAX = 20

const UKURAN_FOTO_MAX_MB = 10
const FORMAT_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
const EKSTENSI_FOTO = /\.(jpe?g|png|webp|heic)$/i

export const FOTO_WAJIB = 'Foto wajib diambil'

export const validateFotoDokumentasi = (files: File[], existingCount: number) => {
  const errors: string[] = []
  const sesuaiFormat = files.filter((file) => FORMAT_FOTO.includes(file.type) || EKSTENSI_FOTO.test(file.name))
  if (sesuaiFormat.length < files.length) errors.push('Format foto harus JPG, PNG, WEBP, atau HEIC')
  const sesuaiUkuran = sesuaiFormat.filter((file) => file.size <= UKURAN_FOTO_MAX_MB * 1024 * 1024)
  if (sesuaiUkuran.length < sesuaiFormat.length) errors.push(`Ukuran foto maksimal ${UKURAN_FOTO_MAX_MB} MB`)
  const valid = sesuaiUkuran.slice(0, Math.max(0, FOTO_DOKUMENTASI_MAX - existingCount))
  if (valid.length < sesuaiUkuran.length) errors.push(`Maksimal ${FOTO_DOKUMENTASI_MAX} foto per pertemuan`)
  return { valid, errors }
}

export const NILAI_MIN = 0
export const NILAI_MAX = 100

export const DURASI_TAMBAHAN_MAX = MENIT_SEHARI

export type KehadiranErrors = Partial<Record<string, string>>

export const validateKehadiran = (kehadiran: KehadiranInput[]): KehadiranErrors => {
  const errors: KehadiranErrors = {}
  for (const { siswaId, hadir, durasiTambahan } of kehadiran) {
    if (hadir && Number(durasiTambahan) > DURASI_TAMBAHAN_MAX) errors[siswaId] = `Maksimal ${DURASI_TAMBAHAN_MAX} menit`
  }
  return errors
}

export type IsiPenilaianErrors = { nilai: Partial<Record<string, string>> }

export const validateIsiPenilaian = ({ komponen }: IsiPenilaianInput): IsiPenilaianErrors => {
  const nilai: IsiPenilaianErrors['nilai'] = {}
  for (const item of komponen) {
    const value = item.nilai.trim()
    if (!value) continue
    if (!/^\d+$/.test(value) || Number(value) < NILAI_MIN || Number(value) > NILAI_MAX)
      nilai[item.id] = `Nilai harus antara ${NILAI_MIN} sampai ${NILAI_MAX}`
  }
  return { nilai }
}
