import { useState, type FormEvent } from 'react'
import { formatBiaya, parseBiaya } from '@/modules/pertemuan'
import { FormField } from '@/shared/components'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, Textarea } from '@/shared/ui'
import { useEditHonor } from '../hooks'
import type { HonorDetail } from '../types'
import styles from './BuatTagihanForm.module.css'

type EditHonorFormProps = {
  honor: HonorDetail
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function EditHonorForm({ honor, onCancel, onSuccess, onError }: EditHonorFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useEditHonor(honor, { onSuccess, onError })
  const [penyesuaian, setPenyesuaian] = useState(honor.penyesuaian ? String(honor.penyesuaian) : '')
  const [catatan, setCatatan] = useState(honor.catatan ?? '')
  const final = honor.status === 'final'

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ ...(!final && { penyesuaian }), catatan })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField
          label="Penyesuaian (opsional)"
          htmlFor="penyesuaian_edit_honor"
          error={fieldErrors.penyesuaian}
          hint={final ? 'Penyesuaian honor yang sudah final tidak bisa diubah' : 'Isi minus untuk potongan, contoh -25.000'}
        >
          <Input
            id="penyesuaian_edit_honor"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            autoComplete="off"
            disabled={final}
            value={formatBiaya(penyesuaian)}
            onChange={(e) => {
              setPenyesuaian(parseBiaya(e.target.value))
              clearFieldError('penyesuaian')
            }}
            aria-invalid={fieldErrors.penyesuaian ? true : undefined}
            aria-describedby={
              fieldErrors.penyesuaian ? fieldErrorId('penyesuaian_edit_honor') : fieldHintId('penyesuaian_edit_honor')
            }
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_edit_honor">
          <Textarea id="catatan_edit_honor" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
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
