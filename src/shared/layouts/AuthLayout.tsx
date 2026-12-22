import { Outlet } from 'react-router'
import { ThemeToggle } from '@/shared/components'
import styles from './AuthLayout.module.css'

export function AuthLayout() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.card}>
          <Outlet />
        </div>
        <ThemeToggle />
      </div>
    </main>
  )
}
