import { formatRupiah } from '@/shared/lib/format'
import { formatTanggalAngka } from './labels'
import type { CatatPembayaranInput, CreateHonorInput, CreateTagihanInput, EditHonorInput, EditTagihanInput } from './types'

const diskonMelebihi = (diskon: number, subtotal: number) =>
  `Diskon (${formatRupiah(diskon)}) melebihi subtotal (${formatRupiah(subtotal)})`

export type BuatTagihanErrors = { pertemuan?: string; diskon?: string }

export const validateBuatTagihan = (input: CreateTagihanInput, subtotal: number): BuatTagihanErrors => {
  const errors: BuatTagihanErrors = {}
  const diskon = Number(input.diskon || 0)
  if (input.pertemuanSiswaIds.length === 0) errors.pertemuan = 'Pertemuan wajib dipilih'
  if (diskon > subtotal) errors.diskon = diskonMelebihi(diskon, subtotal)
  return errors
}

export type EditTagihanErrors = { diskon?: string }

export const validateEditTagihan = (input: EditTagihanInput, subtotal: number): EditTagihanErrors => {
  const errors: EditTagihanErrors = {}
  const diskon = Number(input.diskon || 0)
  if (input.diskon !== undefined && diskon > subtotal) errors.diskon = diskonMelebihi(diskon, subtotal)
  return errors
}

export type TambahItemTagihanErrors = { pertemuan?: string }

export const validateTambahItemTagihan = (pertemuanSiswaIds: string[]): TambahItemTagihanErrors =>
  pertemuanSiswaIds.length === 0 ? { pertemuan: 'Pertemuan wajib dipilih' } : {}

export type CatatPembayaranErrors = { jumlah?: string; tanggalBayar?: string }

export const validateCatatPembayaran = (
  input: CatatPembayaranInput,
  {
    sisa,
    tanggalDokumen,
    hariIni,
    jenis,
  }: { sisa: number; tanggalDokumen: string; hariIni: string; jenis: 'tagihan' | 'honor' },
): CatatPembayaranErrors => {
  const errors: CatatPembayaranErrors = {}
  const jumlah = Number(input.jumlah)
  if (!input.jumlah) errors.jumlah = 'Jumlah pembayaran wajib diisi'
  else if (jumlah <= 0) errors.jumlah = 'Jumlah pembayaran harus lebih dari 0'
  else if (jumlah > sisa)
    errors.jumlah = `Jumlah pembayaran (${formatRupiah(jumlah)}) melebihi sisa ${jenis} (${formatRupiah(sisa)})`
  if (input.tanggalBayar && input.tanggalBayar > hariIni) errors.tanggalBayar = 'Tanggal bayar tidak boleh melebihi hari ini'
  else if (input.tanggalBayar && input.tanggalBayar < tanggalDokumen)
    errors.tanggalBayar = `Tanggal bayar tidak boleh sebelum tanggal ${jenis} (${formatTanggalAngka(tanggalDokumen)})`
  return errors
}

export const hasErrors = (errors: Record<string, string | undefined>) => Object.values(errors).some(Boolean)

export const toPenyesuaian = (value: string) => Number(value) || 0

const totalHonorMinus = (subtotal: number, penyesuaian: number) =>
  Math.round((subtotal + penyesuaian) * 100) < 0
    ? `Total honor tidak boleh minus (subtotal ${formatRupiah(subtotal)}, penyesuaian ${formatRupiah(penyesuaian)})`
    : undefined

export type BuatHonorErrors = { pertemuan?: string; penyesuaian?: string }

export const validateBuatHonor = (input: CreateHonorInput, subtotal: number): BuatHonorErrors => {
  const errors: BuatHonorErrors = {}
  if (input.pertemuanTutorIds.length === 0) errors.pertemuan = 'Pertemuan wajib dipilih'
  const penyesuaian = totalHonorMinus(subtotal, toPenyesuaian(input.penyesuaian))
  if (penyesuaian) errors.penyesuaian = penyesuaian
  return errors
}

export type EditHonorErrors = { penyesuaian?: string }

export const validateEditHonor = (input: EditHonorInput, subtotal: number): EditHonorErrors => {
  if (input.penyesuaian === undefined) return {}
  const penyesuaian = totalHonorMinus(subtotal, toPenyesuaian(input.penyesuaian))
  return penyesuaian ? { penyesuaian } : {}
}
