import { Download } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { useDownloadLaporan } from '../hooks'
import styles from './LaporanAksi.module.css'

type DownloadLaporanButtonProps = {
  laporanId: string
}

export function DownloadLaporanButton({ laporanId }: DownloadLaporanButtonProps) {
  const { download, isPending } = useDownloadLaporan(laporanId, { onError: toast.error })

  return (
    <div className={cx(styles.actions, styles.single)}>
      <Button className={styles.button} loading={isPending} onClick={download}>
        <Download />
        Download PDF
      </Button>
    </div>
  )
}
