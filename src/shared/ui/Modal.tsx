import { useEffect, useId, useRef, type ReactNode } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { useKeyboardFit } from '@/shared/hooks/useKeyboardFit'
import { cx } from '@/shared/lib/cx'
import { IconButton } from './IconButton'
import styles from './Modal.module.css'

type ModalProps = {
  open: boolean
  onClose: () => void
  onBack?: () => void
  title: string
  description?: string
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

export function Modal({ open, onClose, onBack, title, description, size = 'md', children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  useKeyboardFit(open, dialog)

  return (
    <dialog
      ref={dialog}
      className={cx(styles.modal, size === 'sm' && styles.sm, size === 'lg' && styles.lg)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {open && (
        <div className={styles.panel}>
          <header className={styles.header}>
            {onBack && (
              <IconButton aria-label="Kembali" className={styles.back} onClick={onBack}>
                <ArrowLeft />
              </IconButton>
            )}
            <div className={styles.heading}>
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className={styles.description}>
                  {description}
                </p>
              )}
            </div>
            <IconButton aria-label="Tutup" className={styles.close} onClick={onClose}>
              <X />
            </IconButton>
          </header>
          <div className={styles.content}>{children}</div>
        </div>
      )}
    </dialog>
  )
}
