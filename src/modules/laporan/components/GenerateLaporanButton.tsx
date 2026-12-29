import { useState, type FormEvent } from 'react'
import { FileText } from 'lucide-react'
import { Button, Modal } from '@/shared/ui'
import { useBuatLaporan, useGenerateNarasi } from '../hooks'
import type { LaporanInput, NarasiStatus, NilaiPertemuan } from '../types'
import { GrafikNilai, GrafikNilaiSkeleton } from './GrafikNilai'
import { NarasiField } from './NarasiField'
import styles from './GenerateLaporanButton.module.css'

type NarasiFormProps = {
  input: LaporanInput
  nilai: NilaiPertemuan[] | null
  narasi: string
  status: NarasiStatus
  onNarasiChange: (narasi: string) => void
  onCancel: () => void
  onSuccess: (message: string, laporanId: string) => void
  onError: (message: string) => void
}

function NarasiForm({
  input,
  nilai,
  narasi,
  status,
  onNarasiChange,
  onCancel,
  onSuccess,
  onError,
}: NarasiFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useBuatLaporan({ onSuccess, onError })
  const streaming = status === 'streaming'

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ ...input, narasi })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        {nilai ? (
          <GrafikNilai data={nilai} />
        ) : (
          streaming && input.pertemuanSiswaIds.length > 1 && <GrafikNilaiSkeleton />
        )}
        <NarasiField
          id="narasi_laporan"
          value={narasi}
          streaming={streaming}
          error={fieldErrors.narasi}
          onChange={(value) => {
            onNarasiChange(value)
            clearFieldError('narasi')
          }}
        />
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
  const { nilai, narasi, setNarasi, status, generate, cancel } = useGenerateNarasi({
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
            nilai={nilai}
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
