import { useState } from 'react'
import { CalendarX2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { useUbahStatusPertemuan } from '../hooks'

type BatalkanPertemuanButtonProps = {
  pertemuanId: string
  jumlahFoto: number
  onBatal: () => void
}

export function BatalkanPertemuanButton({ pertemuanId, jumlahFoto, onBatal }: BatalkanPertemuanButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const { submit, isPending } = useUbahStatusPertemuan(pertemuanId, 'batal', {
    onSuccess: (message) => {
      setConfirming(false)
      onBatal()
      toast.success(message)
    },
    onError: toast.error,
  })

  return (
    <>
      <Button variant="outline" onClick={() => setConfirming(true)}>
        <CalendarX2 />
        Batalkan Pertemuan
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Batalkan pertemuan?"
        description={
          jumlahFoto > 0
            ? `${jumlahFoto} foto dokumentasi akan ikut dihapus. Pertemuan tidak bisa dibatalkan jika sudah ada siswa yang dinilai.`
            : 'Pertemuan tidak bisa dibatalkan jika sudah ada siswa yang dinilai.'
        }
        confirmLabel="Batalkan Pertemuan"
        tone="danger"
        loading={isPending}
        onConfirm={submit}
        onClose={() => setConfirming(false)}
      />
    </>
  )
}
