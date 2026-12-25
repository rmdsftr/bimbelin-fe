import { Check } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import styles from './Steps.module.css'

type StepsProps = {
  steps: string[]
  current: number
}

export function Steps({ steps, current }: StepsProps) {
  return (
    <ol className={styles.steps}>
      {steps.map((label, index) => {
        const done = index < current
        const active = index === current
        return (
          <li
            key={label}
            className={cx(styles.step, done && styles.done, active && styles.current)}
            aria-current={active ? 'step' : undefined}
          >
            <span className={styles.bar} aria-hidden="true" />
            <span className={styles.info}>
              <span className={styles.marker} aria-hidden="true">
                {done ? <Check /> : index + 1}
              </span>
              <span className={styles.label}>{label}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
