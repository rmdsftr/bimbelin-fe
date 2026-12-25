import { useState, type FormEvent } from 'react'
import { BookOpen } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, Input } from '@/shared/ui'
import { useSaveMapel } from '../hooks'
import type { Mapel, MapelRef } from '../types'
import styles from './ModalForm.module.css'

type MapelFormProps = {
  editing: Mapel | null
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
  onInactive: (mapel: MapelRef) => void
}

export function MapelForm({ editing, onCancel, onSuccess, onError, onInactive }: MapelFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useSaveMapel(editing, {
    onSuccess,
    onError,
    onInactive,
  })
  const [nama, setNama] = useState(editing?.nama ?? '')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ nama })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Nama Mapel" htmlFor="nama_mapel" error={fieldErrors.nama}>
          <Input
            id="nama_mapel"
            prefix={<BookOpen />}
            placeholder="Contoh: Matematika"
            autoComplete="off"
            autoFocus
            maxLength={100}
            value={nama}
            onChange={(e) => {
              setNama(e.target.value)
              clearFieldError('nama')
            }}
            aria-invalid={fieldErrors.nama ? true : undefined}
            aria-describedby={fieldErrors.nama ? fieldErrorId('nama_mapel') : undefined}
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
