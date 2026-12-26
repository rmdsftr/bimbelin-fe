import { useState, type FormEvent } from 'react'
import { FileCheck2, Pencil, Trash2 } from 'lucide-react'
import { ConfirmDialog, FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { toast } from '@/shared/lib/toast'
import { Button, Input, Modal, Textarea } from '@/shared/ui'
import { useFinalkanLaporan, useHapusLaporan, useUbahLaporan } from '../hooks'
import type { Laporan } from '../types'
import styles from './LaporanAksi.module.css'

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

type UbahLaporanFormProps = {
  laporan: Laporan
  onCancel: () => void
  onSuccess: (message: string) => void
}

function UbahLaporanForm({ laporan, onCancel, onSuccess }: UbahLaporanFormProps) {
  const [periodeMulai, setPeriodeMulai] = useState(laporan.periodeMulai)
  const [periodeSelesai, setPeriodeSelesai] = useState(laporan.periodeSelesai)
  const [narasi, setNarasi] = useState(laporan.narasi)
  const { submit, fieldErrors, clearFieldError, isPending } = useUbahLaporan(laporan, {
    onSuccess,
    onError: toast.error,
  })

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ narasi, periodeMulai, periodeSelesai })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <div className={styles.row}>
          <FormField label="Periode mulai" htmlFor="periode_mulai_laporan" error={fieldErrors.periodeMulai}>
            <Input
              id="periode_mulai_laporan"
              type="date"
              value={periodeMulai}
              onChange={(e) => {
                setPeriodeMulai(e.target.value)
                clearFieldError('periodeMulai')
              }}
              aria-invalid={fieldErrors.periodeMulai ? true : undefined}
              aria-describedby={describedBy('periode_mulai_laporan', fieldErrors.periodeMulai)}
            />
          </FormField>
          <FormField label="Periode selesai" htmlFor="periode_selesai_laporan" error={fieldErrors.periodeSelesai}>
            <Input
              id="periode_selesai_laporan"
              type="date"
              value={periodeSelesai}
              onChange={(e) => {
                setPeriodeSelesai(e.target.value)
                clearFieldError('periodeSelesai')
              }}
              aria-invalid={fieldErrors.periodeSelesai ? true : undefined}
              aria-describedby={describedBy('periode_selesai_laporan', fieldErrors.periodeSelesai)}
            />
          </FormField>
        </div>
        <FormField label="Narasi" htmlFor="narasi_ubah_laporan" error={fieldErrors.narasi}>
          <Textarea
            id="narasi_ubah_laporan"
            rows={14}
            value={narasi}
            onChange={(e) => {
              setNarasi(e.target.value)
              clearFieldError('narasi')
            }}
            aria-invalid={fieldErrors.narasi ? true : undefined}
            aria-describedby={describedBy('narasi_ubah_laporan', fieldErrors.narasi)}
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

type LaporanAksiProps = {
  laporan: Laporan
}

export function LaporanAksi({ laporan }: LaporanAksiProps) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState<'hapus' | 'finalkan' | null>(null)
  const closeEdit = () => setEditing(false)
  const closeConfirm = () => setConfirming(null)
  const { hapus, isPending: deleting } = useHapusLaporan(laporan.id, {
    onSuccess: (message) => {
      closeConfirm()
      toast.success(message)
    },
    onError: toast.error,
  })
  const { finalkan, isPending: finalizing } = useFinalkanLaporan(laporan.id, {
    onSuccess: (message) => {
      closeConfirm()
      toast.success(message)
    },
    onError: toast.error,
  })

  return (
    <>
      <div className={styles.actions}>
        <Button variant="outline" className={styles.button} onClick={() => setConfirming('hapus')}>
          <Trash2 />
          Hapus
        </Button>
        <Button variant="outline" className={styles.button} onClick={() => setEditing(true)}>
          <Pencil />
          Edit
        </Button>
        <Button className={styles.button} onClick={() => setConfirming('finalkan')}>
          <FileCheck2 />
          Finalkan
        </Button>
      </div>

      <Modal open={editing} onClose={closeEdit} title="Edit Laporan" description={laporan.mapel} size="lg">
        {editing && (
          <UbahLaporanForm
            laporan={laporan}
            onCancel={closeEdit}
            onSuccess={(message) => {
              closeEdit()
              toast.success(message)
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={confirming === 'hapus'}
        title="Hapus laporan?"
        description="Semua pertemuan di laporan ini bisa dipilih lagi untuk laporan baru"
        confirmLabel="Hapus"
        tone="danger"
        loading={deleting}
        onConfirm={hapus}
        onClose={closeConfirm}
      />
      <ConfirmDialog
        open={confirming === 'finalkan'}
        title="Finalkan laporan?"
        description="Laporan yang sudah final tidak bisa diubah maupun dihapus"
        confirmLabel="Finalkan"
        tone="primary"
        loading={finalizing}
        onConfirm={finalkan}
        onClose={closeConfirm}
      />
    </>
  )
}
