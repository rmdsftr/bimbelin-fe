import { useState, type FormEvent } from 'react'
import { formatBiaya, parseHonor } from '@/modules/pertemuan'
import { FormField } from '@/shared/components'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, Textarea } from '@/shared/ui'
import { useEditTagihan } from '../hooks'
import type { TagihanDetail } from '../types'
import styles from './BuatTagihanForm.module.css'

type EditTagihanFormProps = {
  tagihan: TagihanDetail
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function EditTagihanForm({ tagihan, onCancel, onSuccess, onError }: EditTagihanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useEditTagihan(tagihan, { onSuccess, onError })
  const [diskon, setDiskon] = useState(tagihan.diskon ? String(tagihan.diskon) : '')
  const [catatan, setCatatan] = useState(tagihan.catatan ?? '')
  const final = tagihan.status === 'final'

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ ...(!final && { diskon }), catatan })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField
          label="Diskon (opsional)"
          htmlFor="diskon_edit_tagihan"
          error={fieldErrors.diskon}
          hint={final ? 'Diskon tagihan yang sudah final tidak bisa diubah' : undefined}
        >
          <Input
            id="diskon_edit_tagihan"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            inputMode="decimal"
            autoComplete="off"
            disabled={final}
            value={formatBiaya(diskon)}
            onChange={(e) => {
              setDiskon(parseHonor(e.target.value))
              clearFieldError('diskon')
            }}
            aria-invalid={fieldErrors.diskon ? true : undefined}
            aria-describedby={
              fieldErrors.diskon
                ? fieldErrorId('diskon_edit_tagihan')
                : final
                  ? fieldHintId('diskon_edit_tagihan')
                  : undefined
            }
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_edit_tagihan">
          <Textarea id="catatan_edit_tagihan" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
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
