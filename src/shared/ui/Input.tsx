import { useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import styles from './Input.module.css'

type InputProps = Omit<ComponentProps<'input'>, 'prefix'> & {
  prefix?: ReactNode
  suffix?: ReactNode
}

export function Input({ prefix, suffix, className, ...props }: InputProps) {
  return (
    <div className={cx(styles.control, className)}>
      {prefix && <span className={styles.affix}>{prefix}</span>}
      <input className={styles.input} {...props} />
      {suffix && <span className={styles.affix}>{suffix}</span>}
    </div>
  )
}

export function PasswordInput(props: Omit<InputProps, 'type' | 'suffix'>) {
  const [visible, setVisible] = useState(false)

  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      suffix={
        <button
          type="button"
          className={styles.iconButton}
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      }
    />
  )
}
