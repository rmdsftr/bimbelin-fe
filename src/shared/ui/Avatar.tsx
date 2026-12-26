import { cx } from '@/shared/lib/cx'
import styles from './Avatar.module.css'

type AvatarProps = {
  nama: string
  foto?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const initials = (nama: string) =>
  nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

export function Avatar({ nama, foto, size = 'md', className }: AvatarProps) {
  return (
    <span className={cx(styles.avatar, styles[size], className)} aria-hidden="true">
      {foto ? <img src={foto} alt="" /> : initials(nama)}
    </span>
  )
}
