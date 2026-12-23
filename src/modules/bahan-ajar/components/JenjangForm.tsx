import { useState, type FormEvent } from 'react'
import { Clock, Layers, Wallet } from 'lucide-react'
import { FormField } from '@/shared/components'
import { formatThousands, parseDigits } from '@/shared/lib/format'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, Input } from '@/shared/ui'
import { useSaveJenjang } from '../hooks'
import type { Jenjang } from '../types'
import styles from './ModalForm.module.css'

type JenjangFormProps = {
  editing: Jenjang | null
  onCancel: () => void
  onSuccess: (jenjang: string) => void
  onError: (message: string) => void
}

const invalidProps = (id: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? fieldErrorId(id) : undefined,
})

export function JenjangForm({ editing, onCancel, onSuccess, onError }: JenjangFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useSaveJenjang(editing, {
    onSuccess,
    onError,
  })
  const [jenjang, setJenjang] = useState(editing?.jenjang ?? '')
  const [tarif, setTarif] = useState(editing?.defaultTarif != null ? String(editing.defaultTarif) : '')
  const [durasi, setDurasi] = useState(editing?.defaultDurasi != null ? String(editing.defaultDurasi) : '')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ jenjang, defaultTarif: tarif, defaultDurasi: durasi })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Nama Jenjang" htmlFor="nama_jenjang" error={fieldErrors.jenjang}>
          <Input
            id="nama_jenjang"
            prefix={<Layers />}
            placeholder="Contoh: SMA"
            autoComplete="off"
            autoFocus
            maxLength={20}
            value={jenjang}
            onChange={(e) => {
              setJenjang(e.target.value)
              clearFieldError('jenjang')
            }}
            {...invalidProps('nama_jenjang', fieldErrors.jenjang)}
          />
        </FormField>

        <FormField label="Default Tarif (opsional)" htmlFor="default_tarif" error={fieldErrors.defaultTarif}>
          <Input
            id="default_tarif"
            inputMode="numeric"
            prefix={
              <span className={styles.affixGroup}>
                <Wallet />
                <span className={styles.affixText}>Rp</span>
              </span>
            }
            placeholder="100.000"
            autoComplete="off"
            value={formatThousands(tarif)}
            onChange={(e) => {
              setTarif(parseDigits(e.target.value))
              clearFieldError('defaultTarif')
            }}
            {...invalidProps('default_tarif', fieldErrors.defaultTarif)}
          />
        </FormField>

        <FormField label="Default Durasi (opsional)" htmlFor="default_durasi" error={fieldErrors.defaultDurasi}>
          <Input
            id="default_durasi"
            inputMode="numeric"
            prefix={<Clock />}
            suffix={<span className={styles.affixText}>menit</span>}
            placeholder="90"
            autoComplete="off"
            value={durasi}
            onChange={(e) => {
              setDurasi(parseDigits(e.target.value, 4))
              clearFieldError('defaultDurasi')
            }}
            {...invalidProps('default_durasi', fieldErrors.defaultDurasi)}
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
