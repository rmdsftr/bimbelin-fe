import { useState, type FormEvent } from 'react'
import { FormField } from '@/shared/components'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input } from '@/shared/ui'
import { useEditTutorPertemuan } from '../hooks'
import { formatBiaya, formatHonor, HONOR_KOSONG, parseBiaya, parseHonor } from '../labels'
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
  const [honor, setHonor] = useState(tutor.honor === null ? '' : String(tutor.honor))
  const [tambahanInput, setTambahanInput] = useState(String(tutor.honorTambahan))

  const honorKosong = honor === ''
  const honorTambahan = honorKosong ? '0' : tambahanInput
  const totalHonor = honorKosong ? null : Number(honor) + Number(honorTambahan)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ honor, honorTambahan })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField
          label="Honor (opsional)"
          htmlFor="honor_tutor"
          error={fieldErrors.honor}
          hint="Kosongkan kalau honornya belum ditentukan"
        >
          <Input
            id="honor_tutor"
            inputMode="decimal"
            placeholder={HONOR_KOSONG}
            autoComplete="off"
            prefix={<span className={styles.affixText}>Rp</span>}
            value={formatBiaya(honor)}
            onChange={(e) => {
              setHonor(parseHonor(e.target.value))
              clearFieldError('honor')
              clearFieldError('honorTambahan')
            }}
            aria-invalid={fieldErrors.honor ? true : undefined}
            aria-describedby={fieldErrors.honor ? fieldErrorId('honor_tutor') : fieldHintId('honor_tutor')}
          />
        </FormField>

        <FormField
          label="Honor Tambahan"
          htmlFor="honor_tambahan_tutor"
          error={fieldErrors.honorTambahan}
          hint={honorKosong ? 'Bisa diisi setelah honor ditentukan' : 'Isi minus untuk potongan, contoh -25.000'}
        >
          <Input
            id="honor_tambahan_tutor"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            autoComplete="off"
            disabled={honorKosong}
            value={formatBiaya(honorTambahan)}
            onChange={(e) => {
              setTambahanInput(parseBiaya(e.target.value))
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
              <span className={styles.boxAmount}>{formatHonor(honorKosong ? null : Number(honor))}</span>
            </li>
            <li className={styles.tarifRow}>
              <span>Honor tambahan</span>
              <span className={styles.boxAmount}>{formatHonor(honorKosong ? null : Number(honorTambahan))}</span>
            </li>
          </ul>
          <div className={styles.boxTotal}>
            <span>Total honor</span>
            <span className={styles.boxTotalAmount}>{formatHonor(totalHonor)}</span>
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
