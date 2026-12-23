import type { ComponentProps } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Chip.module.css'

type ChipProps = Omit<ComponentProps<'button'>, 'type'> & {
  selected?: boolean
}

export function Chip({ selected = false, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      className={cx(styles.chip, selected && styles.selected, className)}
      aria-pressed={selected}
      {...props}
    />
  )
}
