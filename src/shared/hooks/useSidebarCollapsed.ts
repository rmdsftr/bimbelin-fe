import { useEffect, useState } from 'react'

const STORAGE_KEY = 'sidebar-collapsed'

function readCollapsed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function saveCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0')
  } catch {
    return
  }
}

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(readCollapsed)

  useEffect(() => {
    saveCollapsed(collapsed)
  }, [collapsed])

  return { collapsed, toggle: () => setCollapsed((c) => !c) }
}
