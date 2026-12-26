import { Link } from 'react-router'
import { cx } from '@/shared/lib/cx'
import { Skeleton } from '@/shared/ui'
import type { TindakLanjutItem } from '../tindak-lanjut'
import styles from './TindakLanjutList.module.css'

type TindakLanjutListProps<K extends string> = {
  items: TindakLanjutItem<K>[]
  tindakLanjut?: Record<K, number>
}

export function TindakLanjutList<K extends string>({ items, tindakLanjut }: TindakLanjutListProps<K>) {
  return (
    <ul className={styles.list} aria-busy={!tindakLanjut}>
      {items.map(({ key, label, icon: Icon, to }) => (
        <li key={key} className={styles.item}>
          <Link to={to} className={cx(styles.row, tindakLanjut && tindakLanjut[key] > 0 && styles.perlu)}>
            <Icon className={styles.icon} aria-hidden="true" />
            <span className={styles.label}>{label}</span>
            {tindakLanjut ? (
              <span className={styles.jumlah}>{tindakLanjut[key]}</span>
            ) : (
              <Skeleton width={20} height={22} />
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
