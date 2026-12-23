import type { ComponentProps } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Textarea.module.css'

export function Textarea({ className, rows = 3, ...props }: ComponentProps<'textarea'>) {
  return <textarea rows={rows} className={cx(styles.textarea, className)} {...props} />
}
