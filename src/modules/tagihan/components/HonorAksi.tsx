import { useState } from 'react'
import { FileCheck2, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { useFinalkanHonor, useHapusHonor } from '../hooks'
import styles from './TagihanAksi.module.css'

type HonorAksiProps = {
  honorId: string
  onDeleted: () => void
}

export function HonorAksi({ honorId, onDeleted }: HonorAksiProps) {
  const [confirming, setConfirming] = useState<'finalkan' | 'hapus' | null>(null)
  const close = () => setConfirming(null)
  const { finalkan, isPending: finalizing } = useFinalkanHonor(honorId, {
    onSuccess: (message) => {
      close()
      toast.success(message)
    },
    onError: toast.error,
  })
  const { hapus, isPending: deleting } = useHapusHonor(honorId, {
    onSuccess: (message) => {
      close()
      onDeleted()
      toast.success(message)
    },
    onError: toast.error,
  })

  return (
    <div className={styles.actions}>
      <Button variant="outline" onClick={() => setConfirming('hapus')}>
        <Trash2 />
        Hapus Honor
      </Button>
      <Button onClick={() => setConfirming('finalkan')}>
        <FileCheck2 />
        Finalkan Honor
      </Button>

      <ConfirmDialog
        open={confirming === 'finalkan'}
        title="Finalkan honor?"
        description="Honor yang sudah final tidak bisa ditambah atau dikurangi pertemuannya, diubah penyesuaiannya, maupun dihapus"
        confirmLabel="Finalkan"
        tone="primary"
        loading={finalizing}
        onConfirm={finalkan}
        onClose={close}
      />
      <ConfirmDialog
        open={confirming === 'hapus'}
        title="Hapus honor?"
        description="Semua pertemuan di honor ini akan kembali muncul di calon honor"
        confirmLabel="Hapus"
        tone="danger"
        loading={deleting}
        onConfirm={hapus}
        onClose={close}
      />
    </div>
  )
}
