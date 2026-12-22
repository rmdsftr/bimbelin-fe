import type { ComponentProps } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './IconButton.module.css'

type IconButtonProps = ComponentProps<'button'> & {
  'aria-label': string
}

export function IconButton({ type = 'button', className, ...props }: IconButtonProps) {
  return <button type={type} className={cx(styles.iconButton, className)} {...props} />
}
