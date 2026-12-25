import { useState } from 'react'
import { ConfirmDialog } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { useUbahStatusPertemuan } from '../hooks'
import styles from './PertemuanSelesaiButton.module.css'

type PertemuanSelesaiButtonProps = {
  pertemuanId: string
  onSelesai: () => void
}

export function PertemuanSelesaiButton({ pertemuanId, onSelesai }: PertemuanSelesaiButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const { submit, isPending } = useUbahStatusPertemuan(pertemuanId, 'selesai', {
    onSuccess: (message) => {
      setConfirming(false)
      onSelesai()
      toast.success(message)
    },
    onError: toast.error,
  })

  return (
    <>
      <Button className={styles.button} onClick={() => setConfirming(true)}>
        Pertemuan Selesai
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Konfirmasi pertemuan selesai?"
        description="Pertemuan yang sudah difinalisasi tidak bisa diubah lagi, kecuali terkait data keuangan"
        confirmLabel="Pertemuan Selesai"
        loading={isPending}
        onConfirm={submit}
        onClose={() => setConfirming(false)}
      />
    </>
  )
}
