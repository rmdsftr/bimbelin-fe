import { useState, type FormEvent } from 'react'
import { FileText } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, Modal, Skeleton, Textarea } from '@/shared/ui'
import { useBuatLaporan, useGenerateNarasi } from '../hooks'
import type { LaporanInput, NarasiStatus } from '../types'
import styles from './GenerateLaporanButton.module.css'

type NarasiFormProps = {
  input: LaporanInput
  narasi: string
  status: NarasiStatus
  onNarasiChange: (narasi: string) => void
  onCancel: () => void
  onSuccess: (message: string, laporanId: string) => void
  onError: (message: string) => void
}

function NarasiForm({ input, narasi, status, onNarasiChange, onCancel, onSuccess, onError }: NarasiFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useBuatLaporan({ onSuccess, onError })
  const streaming = status === 'streaming'

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ ...input, narasi })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Narasi" htmlFor="narasi_laporan" error={fieldErrors.narasi}>
          {streaming && !narasi ? (
            <div className={styles.skeleton} aria-busy="true">
              <Skeleton height={14} />
              <Skeleton height={14} />
              <Skeleton height={14} width="80%" />
              <Skeleton height={14} width="60%" />
            </div>
          ) : (
            <Textarea
              id="narasi_laporan"
              rows={14}
              value={narasi}
              readOnly={streaming}
              aria-busy={streaming || undefined}
              onChange={(e) => {
                onNarasiChange(e.target.value)
                clearFieldError('narasi')
              }}
              aria-invalid={fieldErrors.narasi ? true : undefined}
              aria-describedby={fieldErrors.narasi ? fieldErrorId('narasi_laporan') : undefined}
            />
          )}
        </FormField>
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending} disabled={status !== 'selesai'}>
          {isPending ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}

type GenerateLaporanButtonProps = {
  active: boolean
  description: string
  getInput: () => Promise<LaporanInput | null>
  onSuccess: (message: string, laporanId: string) => void
  onError: (message: string) => void
}

export function GenerateLaporanButton({ active, description, getInput, onSuccess, onError }: GenerateLaporanButtonProps) {
  const [preparing, setPreparing] = useState(false)
  const [input, setInput] = useState<LaporanInput | null>(null)
  const { narasi, setNarasi, status, generate, cancel } = useGenerateNarasi({
    onError: (message) => {
      setInput(null)
      onError(message)
    },
  })

  const open = async () => {
    if (!active || preparing) return
    setPreparing(true)
    const next = await getInput()
    setPreparing(false)
    if (!next) return
    setInput(next)
    void generate(next)
  }

  const close = () => {
    cancel()
    setInput(null)
  }

  return (
    <>
      <Button variant={active ? 'primary' : 'outline-primary'} loading={preparing} onClick={open}>
        <FileText />
        Generate Laporan
      </Button>
      <Modal open={input !== null} onClose={close} title="Generate Laporan" description={description} size="lg">
        {input && (
          <NarasiForm
            input={input}
            narasi={narasi}
            status={status}
            onNarasiChange={setNarasi}
            onCancel={close}
            onSuccess={(message, laporanId) => {
              setInput(null)
              onSuccess(message, laporanId)
            }}
            onError={onError}
          />
        )}
      </Modal>
    </>
  )
}
