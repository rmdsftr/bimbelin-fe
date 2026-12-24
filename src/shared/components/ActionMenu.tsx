import { useEffect, useId, useRef, useState } from 'react'
import { EllipsisVertical, type LucideIcon } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { IconButton } from '@/shared/ui/IconButton'
import styles from './ActionMenu.module.css'

type ActionMenuItem = {
  label: string
  icon: LucideIcon
  tone?: 'danger'
  onSelect?: () => void
}

type ActionMenuProps = {
  label: string
  items: ActionMenuItem[]
}

export function ActionMenu({ label, items }: ActionMenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={root} className={styles.root}>
      <IconButton
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className={styles.trigger}
        onClick={() => setOpen((o) => !o)}
      >
        <EllipsisVertical />
      </IconButton>

      {open && (
        <div id={menuId} className={styles.menu} role="menu" aria-label={label}>
          {items.map(({ label: itemLabel, icon: Icon, tone, onSelect }) => (
            <button
              key={itemLabel}
              type="button"
              role="menuitem"
              className={cx(styles.item, tone === 'danger' && styles.danger)}
              onClick={() => {
                setOpen(false)
                onSelect?.()
              }}
            >
              <Icon className={styles.icon} aria-hidden="true" />
              {itemLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
