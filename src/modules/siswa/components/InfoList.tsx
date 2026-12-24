import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { Skeleton } from '@/shared/ui'
import styles from './InfoList.module.css'

export type InfoItem = {
  label: string
  icon: LucideIcon
  value?: ReactNode
  wide?: boolean
}

type InfoListProps = {
  items: InfoItem[]
  isPending: boolean
}

export function InfoList({ items, isPending }: InfoListProps) {
  return (
    <dl className={styles.list}>
      {items.map(({ label, icon: Icon, value, wide }) => (
        <div key={label} className={cx(styles.item, wide && styles.wide)}>
          <span className={styles.icon} aria-hidden="true">
            <Icon />
          </span>
          <div className={styles.text}>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.value}>
              {isPending ? <Skeleton width={wide ? '60%' : 140} height={14} /> : value || '-'}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
