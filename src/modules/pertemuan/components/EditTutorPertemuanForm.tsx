import { useState, type FormEvent } from 'react'
import { FormField } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input } from '@/shared/ui'
import { useEditTutorPertemuan } from '../hooks'
import { formatBiaya, parseBiaya, parseHonor } from '../labels'
import type { PertemuanTutor } from '../types'
import styles from './TambahPertemuanForm.module.css'

type EditTutorPertemuanFormProps = {
  pertemuanId: string
  tutor: PertemuanTutor
  totalPertemuan: number
  otherTotalHonor: number
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function EditTutorPertemuanForm({
  pertemuanId,
  tutor,
  totalPertemuan,
  otherTotalHonor,
  onCancel,
  onSuccess,
  onError,
}: EditTutorPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useEditTutorPertemuan(
    pertemuanId,
    tutor,
    { otherTotalHonor, totalPertemuan },
    { onSuccess, onError },
  )
  const [honor, setHonor] = useState(String(tutor.honor))
  const [honorTambahan, setHonorTambahan] = useState(String(tutor.honorTambahan))

  const totalHonor = Number(honor) + Number(honorTambahan)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ honor, honorTambahan })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Honor" htmlFor="honor_tutor" error={fieldErrors.honor}>
          <Input
            id="honor_tutor"
            inputMode="decimal"
            placeholder="0"
            autoComplete="off"
            prefix={<span className={styles.affixText}>Rp</span>}
            value={formatBiaya(honor)}
            onChange={(e) => {
              setHonor(parseHonor(e.target.value))
              clearFieldError('honor')
            }}
            aria-invalid={fieldErrors.honor ? true : undefined}
            aria-describedby={describedBy('honor_tutor', fieldErrors.honor)}
          />
        </FormField>

        <FormField
          label="Honor Tambahan"
          htmlFor="honor_tambahan_tutor"
          error={fieldErrors.honorTambahan}
          hint="Isi minus untuk potongan, contoh -25.000"
        >
          <Input
            id="honor_tambahan_tutor"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            autoComplete="off"
            value={formatBiaya(honorTambahan)}
            onChange={(e) => {
              setHonorTambahan(parseBiaya(e.target.value))
              clearFieldError('honorTambahan')
            }}
            aria-invalid={fieldErrors.honorTambahan ? true : undefined}
            aria-describedby={
              fieldErrors.honorTambahan ? fieldErrorId('honor_tambahan_tutor') : fieldHintId('honor_tambahan_tutor')
            }
          />
        </FormField>

        <div className={styles.box}>
          <ul className={styles.boxList}>
            <li className={styles.tarifRow}>
              <span>Honor</span>
              <span className={styles.boxAmount}>{formatRupiah(Number(honor))}</span>
            </li>
            <li className={styles.tarifRow}>
              <span>Honor tambahan</span>
              <span className={styles.boxAmount}>{formatRupiah(Number(honorTambahan))}</span>
            </li>
          </ul>
          <div className={styles.boxTotal}>
            <span>Total honor</span>
            <span className={styles.boxTotalAmount}>{formatRupiah(totalHonor)}</span>
          </div>
        </div>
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
