import { Check } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import styles from './Steps.module.css'

type StepsProps = {
  steps: string[]
  current: number
  done?: boolean[]
}

export function Steps({ steps, current, done }: StepsProps) {
  return (
    <ol className={styles.steps}>
      {steps.map((label, index) => {
        const checked = done ? done[index] : index < current
        const active = index === current
        return (
          <li
            key={label}
            className={cx(styles.step, active ? styles.current : checked && styles.done)}
            aria-current={active ? 'step' : undefined}
          >
            <span className={styles.bar} aria-hidden="true" />
            <span className={styles.info}>
              <span className={styles.marker} aria-hidden="true">
                {checked ? <Check /> : index + 1}
              </span>
              <span className={styles.label}>{label}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
