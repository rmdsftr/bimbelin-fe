import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { Skeleton } from '@/shared/ui/Skeleton'
import styles from './StatCard.module.css'

type StatCardProps = {
  label: string
  value: ReactNode
  icon: LucideIcon
  tone?: 'primary' | 'success' | 'info' | 'warning' | 'danger'
  loading?: boolean
}

export function StatCard({ label, value, icon: Icon, tone = 'primary', loading = false }: StatCardProps) {
  return (
    <div className={styles.card}>
      <span className={cx(styles.icon, styles[tone])} aria-hidden="true">
        <Icon />
      </span>
      <div className={styles.body}>
        <p className={styles.label}>{label}</p>
        {loading ? <Skeleton width={48} height={24} /> : <p className={styles.value}>{value}</p>}
      </div>
    </div>
  )
}
