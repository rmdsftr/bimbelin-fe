import { cx } from '@/shared/lib/cx'
import styles from './Legend.module.css'

type LegendProps = {
  items: { label: string; tone: 'primary' | 'secondary' | 'secondaryMuda'; value?: string }[]
}

export function Legend({ items }: LegendProps) {
  return (
    <ul className={styles.legend}>
      {items.map(({ label, tone, value }) => (
        <li key={label} className={styles.item}>
          <span className={cx(styles.swatch, styles[tone])} aria-hidden="true" />
          {label}
          {value && <strong className={styles.value}>{value}</strong>}
        </li>
      ))}
    </ul>
  )
}
