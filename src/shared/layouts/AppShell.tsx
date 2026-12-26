import { useEffect, useState, type ReactNode } from 'react'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { Brand } from '@/shared/components/Brand'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { useSidebarCollapsed } from '@/shared/hooks/useSidebarCollapsed'
import { cx } from '@/shared/lib/cx'
import type { NavItem } from './nav'
import styles from './AppShell.module.css'

type AppShellProps = {
  items: NavItem[]
  footer: (state: { compact: boolean; closeDrawer: () => void }) => ReactNode
}

const SIDEBAR_ID = 'app-sidebar'

export function AppShell({ items, footer }: AppShellProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const { collapsed, toggle } = useSidebarCollapsed()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const compact = isDesktop && collapsed
  const closeDrawer = () => setDrawerOpen(false)

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  return (
    <div className={cx(styles.shell, compact && styles.collapsed, drawerOpen && styles.drawerOpen)}>
      <button
        type="button"
        className={cx(styles.iconButton, styles.menuButton)}
        onClick={() => setDrawerOpen(true)}
        aria-label="Buka menu"
        aria-expanded={drawerOpen}
        aria-controls={SIDEBAR_ID}
      >
        <PanelLeftOpen />
      </button>
      <div className={styles.backdrop} onClick={closeDrawer} aria-hidden="true" />

      <aside id={SIDEBAR_ID} className={styles.sidebar} inert={!isDesktop && !drawerOpen}>
        <div className={styles.header}>
          <Brand compact={compact} />
          {isDesktop ? (
            <button
              type="button"
              className={styles.iconButton}
              onClick={toggle}
              aria-label={compact ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
              title={compact ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
            >
              {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
            </button>
          ) : (
            <button
              type="button"
              className={styles.iconButton}
              onClick={closeDrawer}
              aria-label="Tutup menu"
            >
              <PanelLeftClose />
            </button>
          )}
        </div>

        <nav className={styles.nav} aria-label="Menu utama">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cx(styles.item, isActive && styles.active)}
              data-label={label}
              aria-label={compact ? label : undefined}
              onClick={closeDrawer}
            >
              <Icon className={styles.icon} />
              <span className={styles.label}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.footer}>{footer({ compact, closeDrawer })}</div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
