import { useEffect, useId, useRef, useState } from 'react'
import { ChevronsUpDown, LogOut, Moon } from 'lucide-react'
import { Link } from 'react-router'
import type { NavItem } from '@/shared/layouts/nav'
import { cx } from '@/shared/lib/cx'
import { Avatar } from '@/shared/ui/Avatar'
import { ThemeToggle } from './ThemeToggle'
import styles from './UserMenu.module.css'

type UserMenuProps = {
  nama: string
  roleLabel: string
  foto?: string | null
  compact?: boolean
  items?: NavItem[]
  onNavigate?: () => void
  onLogout: () => void
  isLoggingOut?: boolean
}

export function UserMenu({
  nama,
  roleLabel,
  foto,
  compact = false,
  items = [],
  onNavigate,
  onLogout,
  isLoggingOut = false,
}: UserMenuProps) {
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
    <div ref={root} className={cx(styles.root, compact && styles.compact)}>
      {open && (
        <div id={menuId} className={styles.menu}>
          <div className={styles.row}>
            <span className={styles.rowLabel}>
              <Moon />
              Mode gelap
            </span>
            <ThemeToggle />
          </div>
          {items.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={styles.item}
              onClick={() => {
                setOpen(false)
                onNavigate?.()
              }}
            >
              <Icon />
              {label}
            </Link>
          ))}
          <div className={styles.separator} />
          <button
            type="button"
            className={cx(styles.item, styles.danger)}
            onClick={onLogout}
            disabled={isLoggingOut}
          >
            <LogOut />
            {isLoggingOut ? 'Keluar…' : 'Keluar'}
          </button>
        </div>
      )}

      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={compact ? `${nama}, ${roleLabel}` : undefined}
        title={compact ? nama : undefined}
      >
        <Avatar nama={nama} foto={foto} />
        {!compact && (
          <>
            <span className={styles.info}>
              <span className={styles.name}>{nama}</span>
              <span className={styles.role}>{roleLabel}</span>
            </span>
            <ChevronsUpDown className={styles.chevron} />
          </>
        )}
      </button>
    </div>
  )
}
