import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/shared/hooks/useTheme'
import { cx } from '@/shared/lib/cx'
import styles from './ThemeToggle.module.css'

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Mode gelap"
      title={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      className={cx(styles.switch, className)}
      onClick={toggleTheme}
    >
      <span className={styles.thumb}>{isDark ? <Moon /> : <Sun />}</span>
    </button>
  )
}
