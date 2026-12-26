import { useState, type FormEvent } from 'react'
import { formatBiaya, formatTanggal, parseBiaya } from '@/modules/pertemuan'
import { FormField } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { formatRupiah } from '@/shared/lib/format'
import { Button, Input, Textarea } from '@/shared/ui'
import { useBuatHonor } from '../hooks'
import type { CalonHonor } from '../types'
import { toPenyesuaian } from '../validation'
import styles from './BuatTagihanForm.module.css'

type BuatHonorFormProps = {
  calon: CalonHonor
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const PERTEMUAN_ERROR_ID = fieldErrorId('pertemuan_honor')

export function BuatHonorForm({ calon, onCancel, onSuccess, onError }: BuatHonorFormProps) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(calon.pertemuan.map((item) => item.id)))
  const [penyesuaian, setPenyesuaian] = useState('')
  const [catatan, setCatatan] = useState('')
  const subtotal = calon.pertemuan.filter((item) => selected.has(item.id)).reduce((sum, item) => sum + item.jumlah, 0)
  const penyesuaianValue = toPenyesuaian(penyesuaian)
  const { submit, fieldErrors, clearFieldError, isPending } = useBuatHonor(subtotal, { onSuccess, onError })

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    clearFieldError('pertemuan')
    clearFieldError('penyesuaian')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({
      tutorId: calon.tutorId,
      pertemuanTutorIds: calon.pertemuan.filter((item) => selected.has(item.id)).map((item) => item.id),
      penyesuaian,
      catatan,
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <fieldset
          className={styles.fieldset}
          aria-invalid={fieldErrors.pertemuan ? true : undefined}
          aria-describedby={fieldErrors.pertemuan ? PERTEMUAN_ERROR_ID : undefined}
        >
          <legend className={styles.legend}>Pertemuan</legend>
          <ul className={styles.list}>
            {calon.pertemuan.map((item) => (
              <li key={item.id}>
                <label className={styles.option}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={selected.has(item.id)}
                    onChange={() => toggle(item.id)}
                  />
                  <span className={styles.main}>
                    <span className={styles.mapel}>{item.mapel}</span>
                    <span className={styles.meta}>
                      {formatTanggal(item.tanggal)} · {item.jamMulai} – {item.jamSelesai}
                    </span>
                  </span>
                  <span className={styles.jumlah}>{formatRupiah(item.jumlah)}</span>
                </label>
              </li>
            ))}
          </ul>
          {fieldErrors.pertemuan && (
            <p id={PERTEMUAN_ERROR_ID} className={styles.error}>
              <span className={styles.errorIcon} aria-hidden="true">
                ⚠️
              </span>
              {fieldErrors.pertemuan}
            </p>
          )}
        </fieldset>

        <FormField
          label="Penyesuaian (opsional)"
          htmlFor="penyesuaian_honor"
          error={fieldErrors.penyesuaian}
          hint="Isi minus untuk potongan, contoh -25.000"
        >
          <Input
            id="penyesuaian_honor"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            autoComplete="off"
            value={formatBiaya(penyesuaian)}
            onChange={(e) => {
              setPenyesuaian(parseBiaya(e.target.value))
              clearFieldError('penyesuaian')
            }}
            aria-invalid={fieldErrors.penyesuaian ? true : undefined}
            aria-describedby={
              fieldErrors.penyesuaian ? fieldErrorId('penyesuaian_honor') : fieldHintId('penyesuaian_honor')
            }
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_honor">
          <Textarea id="catatan_honor" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </FormField>

        <dl className={styles.summary}>
          <div className={styles.summaryRow}>
            <dt>Subtotal</dt>
            <dd>{formatRupiah(subtotal)}</dd>
          </div>
          <div className={styles.summaryRow}>
            <dt>Penyesuaian</dt>
            <dd>{formatRupiah(penyesuaianValue)}</dd>
          </div>
          <div className={cx(styles.summaryRow, styles.summaryTotal)}>
            <dt>Total</dt>
            <dd>{formatRupiah(subtotal + penyesuaianValue)}</dd>
          </div>
        </dl>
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
