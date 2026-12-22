import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Alert.module.css'

type AlertProps = {
  tone?: 'success' | 'warning' | 'danger' | 'info'
  children: ReactNode
}

export function Alert({ tone = 'info', children }: AlertProps) {
  const urgent = tone === 'danger' || tone === 'warning'

  return (
    <div className={cx(styles.alert, styles[tone])} role={urgent ? 'alert' : 'status'}>
      {tone === 'danger' && (
        <span className={styles.icon} aria-hidden="true">
          ⚠️
        </span>
      )}
      {children}
    </div>
  )
}
