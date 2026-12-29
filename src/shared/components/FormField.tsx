import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import styles from './FormField.module.css'

type FormFieldProps = {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  action?: ReactNode
  children: ReactNode
}

export function FormField({ label, htmlFor, error, hint, action, children }: FormFieldProps) {
  const labelElement = (
    <label htmlFor={htmlFor} className={styles.label}>
      {label}
    </label>
  )

  return (
    <div className={styles.field}>
      {action ? (
        <div className={styles.header}>
          {labelElement}
          {action}
        </div>
      ) : (
        labelElement
      )}
      {children}
      {error ? (
        <p id={fieldErrorId(htmlFor)} className={styles.error}>
          <span className={styles.icon} aria-hidden="true">
            ⚠️
          </span>
          {error}
        </p>
      ) : (
        hint && (
          <p id={fieldHintId(htmlFor)} className={styles.hint}>
            <Info className={styles.hintIcon} aria-hidden="true" />
            {hint}
          </p>
        )
      )}
    </div>
  )
}
