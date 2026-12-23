import type { ComponentProps } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Table.module.css'

export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div className={styles.scroll}>
      <table className={cx(styles.table, className)} {...props} />
    </div>
  )
}

export function THead({ className, ...props }: ComponentProps<'thead'>) {
  return <thead className={cx(styles.thead, className)} {...props} />
}

export function TBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody className={cx(styles.tbody, className)} {...props} />
}

export function Tr({ className, ...props }: ComponentProps<'tr'>) {
  return <tr className={cx(styles.tr, className)} {...props} />
}

export function Th({ className, scope = 'col', ...props }: ComponentProps<'th'>) {
  return <th scope={scope} className={cx(styles.th, className)} {...props} />
}

export function Td({ className, ...props }: ComponentProps<'td'>) {
  return <td className={cx(styles.td, className)} {...props} />
}
