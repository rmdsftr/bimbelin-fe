import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { CircleAlert, CircleCheck, Info, X, type LucideIcon } from 'lucide-react'
import { useToasts } from '@/shared/hooks/useToasts'
import { cx } from '@/shared/lib/cx'
import { dismissToast, markToastEntered, type ToastTone } from '@/shared/lib/toast'
import styles from './Toaster.module.css'

const icons: Record<ToastTone, LucideIcon> = {
  success: CircleCheck,
  danger: CircleAlert,
  info: Info,
}

function subscribeOpenDialog(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['open'],
  })
  return () => observer.disconnect()
}

const getHost = (): HTMLElement =>
  Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]')).at(-1) ?? document.body

export function Toaster() {
  const toasts = useToasts()
  const host = useSyncExternalStore(subscribeOpenDialog, getHost)
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el?.isConnected) return
    if (el.matches(':popover-open')) el.hidePopover()
    if (toasts.length > 0) el.showPopover()
  }, [toasts, host])

  return createPortal(
    <div ref={root} popover="manual" className={styles.toaster} role="status" aria-live="polite">
      {toasts.map(({ id, tone, message, entered }) => {
        const Icon = icons[tone]
        return (
          <div
            key={id}
            className={cx(styles.toast, styles[tone], !entered && styles.enter)}
            onAnimationEnd={() => markToastEntered(id)}
          >
            <Icon className={styles.icon} aria-hidden="true" />
            <p className={styles.message}>{message}</p>
            <button
              type="button"
              className={styles.close}
              onClick={() => dismissToast(id)}
              aria-label="Tutup pesan"
            >
              <X />
            </button>
          </div>
        )
      })}
    </div>,
    host,
  )
}
