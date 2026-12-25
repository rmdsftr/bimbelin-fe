import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Switch.module.css'

type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  children?: ReactNode
  id?: string
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function Switch({ checked, onChange, children, id, disabled, className, 'aria-label': ariaLabel }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className={cx(styles.switch, checked && styles.checked, className)}
      onClick={() => onChange(!checked)}
    >
      {children && <span className={styles.label}>{children}</span>}
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </button>
  )
}
