import { useState, type FormEvent } from 'react'
import { formatBiaya, formatTanggal, parseHonor } from '@/modules/pertemuan'
import { FormField } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { fieldErrorId } from '@/shared/lib/form'
import { formatRupiah } from '@/shared/lib/format'
import { Button, Input, Textarea } from '@/shared/ui'
import { useBuatTagihan } from '../hooks'
import type { CalonTagihan } from '../types'
import styles from './BuatTagihanForm.module.css'

type BuatTagihanFormProps = {
  calon: CalonTagihan
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const PERTEMUAN_ERROR_ID = fieldErrorId('pertemuan_tagihan')

export function BuatTagihanForm({ calon, onCancel, onSuccess, onError }: BuatTagihanFormProps) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(calon.pertemuan.map((item) => item.id)))
  const [diskon, setDiskon] = useState('')
  const [catatan, setCatatan] = useState('')
  const subtotal = calon.pertemuan.filter((item) => selected.has(item.id)).reduce((sum, item) => sum + item.jumlah, 0)
  const diskonValue = Number(diskon || 0)
  const { submit, fieldErrors, clearFieldError, isPending } = useBuatTagihan(subtotal, { onSuccess, onError })

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    clearFieldError('pertemuan')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({
      siswaId: calon.siswaId,
      pertemuanSiswaIds: calon.pertemuan.filter((item) => selected.has(item.id)).map((item) => item.id),
      diskon,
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

        <FormField label="Diskon (opsional)" htmlFor="diskon_tagihan" error={fieldErrors.diskon}>
          <Input
            id="diskon_tagihan"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            inputMode="decimal"
            autoComplete="off"
            value={formatBiaya(diskon)}
            onChange={(e) => {
              setDiskon(parseHonor(e.target.value))
              clearFieldError('diskon')
            }}
            aria-invalid={fieldErrors.diskon ? true : undefined}
            aria-describedby={fieldErrors.diskon ? fieldErrorId('diskon_tagihan') : undefined}
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_tagihan">
          <Textarea id="catatan_tagihan" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </FormField>

        <dl className={styles.summary}>
          <div className={styles.summaryRow}>
            <dt>Subtotal</dt>
            <dd>{formatRupiah(subtotal)}</dd>
          </div>
          <div className={styles.summaryRow}>
            <dt>Diskon</dt>
            <dd>{formatRupiah(diskonValue)}</dd>
          </div>
          <div className={cx(styles.summaryRow, styles.summaryTotal)}>
            <dt>Total</dt>
            <dd>{formatRupiah(subtotal - diskonValue)}</dd>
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
