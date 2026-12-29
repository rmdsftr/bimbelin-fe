import { Bold } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { IconButton } from '@/shared/ui'
import styles from './NarasiField.module.css'

type TombolTebalProps = {
  aktif?: boolean
  onClick?: () => void
}

export function TombolTebal({ aktif = false, onClick }: TombolTebalProps) {
  return (
    <IconButton
      aria-label="Tebal"
      aria-pressed={aktif}
      className={cx(styles.tebal, aktif && styles.aktif)}
      disabled={!onClick}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <Bold />
    </IconButton>
  )
}
