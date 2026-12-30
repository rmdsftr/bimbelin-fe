import { Copy } from 'lucide-react'
import { toast } from '@/shared/lib/toast'
import { IconButton } from '@/shared/ui'
import styles from './TeksSalin.module.css'

type TeksSalinProps = {
  teks: string
  label: string
}

export function TeksSalin({ teks, label }: TeksSalinProps) {
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(teks)
      toast.success(`${label} disalin`)
    } catch {
      toast.error(`${label} gagal disalin`)
    }
  }

  return (
    <span className={styles.root}>
      {teks}
      <span className={styles.aksi}>
        <IconButton aria-label={`Salin ${label.toLowerCase()}`} className={styles.tombol} onClick={() => void salin()}>
          <Copy />
        </IconButton>
      </span>
    </span>
  )
}
