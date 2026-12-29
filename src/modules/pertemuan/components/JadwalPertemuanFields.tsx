import { MapPin, Timer } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { parseDigits } from '@/shared/lib/format'
import { Input, Textarea } from '@/shared/ui'
import type { JadwalPertemuanInput } from '../types'
import { CATATAN_PERTEMUAN_MAX, LOKASI_PERTEMUAN_MAX, type JadwalPertemuanErrors } from '../validation'
import styles from './TambahPertemuanForm.module.css'

type JadwalPertemuanFieldsProps = {
  value: JadwalPertemuanInput
  onChange: (field: keyof JadwalPertemuanInput, value: string) => void
  errors: JadwalPertemuanErrors
  durasiHint?: string
  jadwalTerkunci?: boolean
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function JadwalPertemuanFields({
  value,
  onChange,
  errors,
  durasiHint,
  jadwalTerkunci,
}: JadwalPertemuanFieldsProps) {
  return (
    <>
      <div className={styles.row}>
        <FormField label="Tanggal" htmlFor="tanggal_pertemuan" error={errors.tanggal}>
          <Input
            id="tanggal_pertemuan"
            type="date"
            disabled={jadwalTerkunci}
            value={value.tanggal}
            onChange={(e) => onChange('tanggal', e.target.value)}
            aria-invalid={errors.tanggal ? true : undefined}
            aria-describedby={describedBy('tanggal_pertemuan', errors.tanggal)}
          />
        </FormField>
        <FormField label="Jam Mulai" htmlFor="jam_pertemuan" error={errors.jamMulai}>
          <Input
            id="jam_pertemuan"
            type="time"
            disabled={jadwalTerkunci}
            value={value.jamMulai}
            onChange={(e) => onChange('jamMulai', e.target.value)}
            aria-invalid={errors.jamMulai ? true : undefined}
            aria-describedby={describedBy('jam_pertemuan', errors.jamMulai)}
          />
        </FormField>
      </div>

      <FormField label="Durasi" htmlFor="durasi_pertemuan" error={errors.durasi} hint={durasiHint}>
        <Input
          id="durasi_pertemuan"
          inputMode="numeric"
          prefix={<Timer />}
          suffix={<span className={styles.affixText}>menit</span>}
          placeholder="90"
          autoComplete="off"
          disabled={jadwalTerkunci}
          value={value.durasi}
          onChange={(e) => onChange('durasi', parseDigits(e.target.value))}
          aria-invalid={errors.durasi ? true : undefined}
          aria-describedby={
            errors.durasi ? fieldErrorId('durasi_pertemuan') : durasiHint ? fieldHintId('durasi_pertemuan') : undefined
          }
        />
      </FormField>

      <FormField label="Lokasi" htmlFor="lokasi_pertemuan" error={errors.lokasi}>
        <Input
          id="lokasi_pertemuan"
          prefix={<MapPin />}
          placeholder="Contoh: Rumah siswa, Online (Zoom)"
          maxLength={LOKASI_PERTEMUAN_MAX}
          value={value.lokasi}
          onChange={(e) => onChange('lokasi', e.target.value)}
          aria-invalid={errors.lokasi ? true : undefined}
          aria-describedby={describedBy('lokasi_pertemuan', errors.lokasi)}
        />
      </FormField>

      <FormField label="Catatan (opsional)" htmlFor="catatan_pertemuan" error={errors.catatan}>
        <Textarea
          id="catatan_pertemuan"
          placeholder="Contoh: Bawa buku paket dan kalkulator"
          maxLength={CATATAN_PERTEMUAN_MAX}
          value={value.catatan}
          onChange={(e) => onChange('catatan', e.target.value)}
          aria-invalid={errors.catatan ? true : undefined}
          aria-describedby={describedBy('catatan_pertemuan', errors.catatan)}
        />
      </FormField>
    </>
  )
}
