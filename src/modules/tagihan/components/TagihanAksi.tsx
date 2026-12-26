import { useState } from 'react'
import { FileCheck2, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { useFinalkanTagihan, useHapusTagihan } from '../hooks'
import styles from './TagihanAksi.module.css'

type TagihanAksiProps = {
  tagihanId: string
  onDeleted: () => void
}

export function TagihanAksi({ tagihanId, onDeleted }: TagihanAksiProps) {
  const [confirming, setConfirming] = useState<'finalkan' | 'hapus' | null>(null)
  const close = () => setConfirming(null)
  const { finalkan, isPending: finalizing } = useFinalkanTagihan(tagihanId, {
    onSuccess: (message) => {
      close()
      toast.success(message)
    },
    onError: toast.error,
  })
  const { hapus, isPending: deleting } = useHapusTagihan(tagihanId, {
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
        Hapus Tagihan
      </Button>
      <Button onClick={() => setConfirming('finalkan')}>
        <FileCheck2 />
        Finalkan Tagihan
      </Button>

      <ConfirmDialog
        open={confirming === 'finalkan'}
        title="Finalkan tagihan?"
        description="Tagihan yang sudah final tidak bisa ditambah atau dikurangi pertemuannya, diubah diskonnya, maupun dihapus"
        confirmLabel="Finalkan"
        tone="primary"
        loading={finalizing}
        onConfirm={finalkan}
        onClose={close}
      />
      <ConfirmDialog
        open={confirming === 'hapus'}
        title="Hapus tagihan?"
        description="Semua pertemuan di tagihan ini akan kembali muncul di calon tagihan"
        confirmLabel="Hapus"
        tone="danger"
        loading={deleting}
        onConfirm={hapus}
        onClose={close}
      />
    </div>
  )
}
