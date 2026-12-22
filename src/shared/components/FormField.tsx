import type { ReactNode } from 'react'
import { fieldErrorId } from '@/shared/lib/form'
import styles from './FormField.module.css'

type FormFieldProps = {
  label: string
  htmlFor: string
  error?: string
  children: ReactNode
}

export function FormField({ label, htmlFor, error, children }: FormFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={htmlFor} className={styles.label}>
        {label}
      </label>
      {children}
      {error && (
        <p id={fieldErrorId(htmlFor)} className={styles.error}>
          <span className={styles.icon} aria-hidden="true">
            ⚠️
          </span>
          {error}
        </p>
      )}
    </div>
  )
}
