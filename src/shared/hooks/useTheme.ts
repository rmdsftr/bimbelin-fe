import { useSyncExternalStore } from 'react'
import { getTheme, setTheme, subscribeTheme } from '@/shared/lib/theme'

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme)
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')

  return { theme, setTheme, toggleTheme }
}
