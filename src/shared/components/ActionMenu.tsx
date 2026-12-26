import { useEffect, useId, useRef, useState } from 'react'
import { EllipsisVertical, type LucideIcon } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { Button } from '@/shared/ui/Button'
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
  buttonIcon?: LucideIcon
  items: ActionMenuItem[]
}

export function ActionMenu({ label, buttonIcon: ButtonIcon, items }: ActionMenuProps) {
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

  const triggerProps = {
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => setOpen((o) => !o),
  } as const

  return (
    <div ref={root} className={styles.root}>
      {ButtonIcon ? (
        <Button variant="outline" {...triggerProps}>
          <ButtonIcon />
          {label}
        </Button>
      ) : (
        <IconButton aria-label={label} className={styles.trigger} {...triggerProps}>
          <EllipsisVertical />
        </IconButton>
      )}

      {open && (
        <div id={menuId} className={cx(styles.menu, ButtonIcon && styles.fit)} role="menu" aria-label={label}>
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
