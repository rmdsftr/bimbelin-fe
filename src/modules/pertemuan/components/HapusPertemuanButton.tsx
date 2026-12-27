import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { useHapusPertemuan } from '../hooks'

type HapusPertemuanButtonProps = {
  pertemuanId: string
  onDeleted: () => void
}

export function HapusPertemuanButton({ pertemuanId, onDeleted }: HapusPertemuanButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const { hapus, isPending } = useHapusPertemuan(pertemuanId, {
    onSuccess: (message) => {
      setConfirming(false)
      onDeleted()
      toast.success(message)
    },
    onError: toast.error,
  })

  return (
    <>
      <Button variant="outline" onClick={() => setConfirming(true)}>
        <Trash2 />
        Hapus Pertemuan
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Hapus pertemuan?"
        description="Tindakan ini tidak bisa dibatalkan dan data pertemuan yang sudah ada akan dihapus permanen"
        confirmLabel="Hapus"
        tone="danger"
        loading={isPending}
        onConfirm={hapus}
        onClose={() => setConfirming(false)}
      />
    </>
  )
}
