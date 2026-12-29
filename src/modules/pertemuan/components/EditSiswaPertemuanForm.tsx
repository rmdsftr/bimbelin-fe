import { useState, type FormEvent } from 'react'
import { FormField } from '@/shared/components'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, Textarea } from '@/shared/ui'
import { useEditSiswaPertemuan } from '../hooks'
import { formatBiaya, parseBiaya } from '../labels'
import type { PertemuanSiswa } from '../types'
import { CATATAN_PERTEMUAN_MAX } from '../validation'
import styles from './TambahPertemuanForm.module.css'

type EditSiswaPertemuanFormProps = {
  pertemuanId: string
  siswa: PertemuanSiswa
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const HINT_BIAYA = 'Isi minus untuk potongan, contoh -25.000'

const hintBiaya = ({ hadir, durasiTambahan }: PertemuanSiswa) => {
  if (!hadir) return 'Biaya tambahan hanya bisa diisi jika siswa hadir'
  return durasiTambahan > 0 ? `Durasi tambahan siswa ini ${durasiTambahan} menit. ${HINT_BIAYA}` : HINT_BIAYA
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function EditSiswaPertemuanForm({ pertemuanId, siswa, onCancel, onSuccess, onError }: EditSiswaPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useEditSiswaPertemuan(pertemuanId, siswa, {
    onSuccess,
    onError,
  })
  const [biayaTambahan, setBiayaTambahan] = useState(String(siswa.biayaTambahan))
  const [catatan, setCatatan] = useState(siswa.catatan)
  const hadir = siswa.hadir

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ ...(hadir && { biayaTambahan }), catatan })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField
          label="Biaya Tambahan"
          htmlFor="biaya_tambahan_siswa"
          error={fieldErrors.biayaTambahan}
          hint={hintBiaya(siswa)}
        >
          <Input
            id="biaya_tambahan_siswa"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            autoComplete="off"
            disabled={!hadir}
            value={formatBiaya(biayaTambahan)}
            onChange={(e) => {
              setBiayaTambahan(parseBiaya(e.target.value))
              clearFieldError('biayaTambahan')
            }}
            aria-invalid={fieldErrors.biayaTambahan ? true : undefined}
            aria-describedby={
              fieldErrors.biayaTambahan ? fieldErrorId('biaya_tambahan_siswa') : fieldHintId('biaya_tambahan_siswa')
            }
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_siswa_pertemuan" error={fieldErrors.catatan}>
          <Textarea
            id="catatan_siswa_pertemuan"
            placeholder="Contoh: Izin sakit, materi dikirim lewat WA"
            maxLength={CATATAN_PERTEMUAN_MAX}
            value={catatan}
            onChange={(e) => {
              setCatatan(e.target.value)
              clearFieldError('catatan')
            }}
            aria-invalid={fieldErrors.catatan ? true : undefined}
            aria-describedby={describedBy('catatan_siswa_pertemuan', fieldErrors.catatan)}
          />
        </FormField>
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending}>
          {isPending ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}
