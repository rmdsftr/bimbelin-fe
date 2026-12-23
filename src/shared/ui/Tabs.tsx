import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Tabs.module.css'

type TabItem<T> = {
  value: T
  label: string
}

type TabsProps<T> = {
  id: string
  tabs: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  'aria-label': string
}

const tabId = (id: string, value: string) => `${id}-tab-${value}`
const panelId = (id: string, value: string) => `${id}-panel-${value}`

export function Tabs<T extends string>({
  id,
  tabs,
  value,
  onChange,
  'aria-label': ariaLabel,
}: TabsProps<T>) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([])

  const select = (index: number) => {
    const tab = tabs[index]
    if (!tab) return
    onChange(tab.value)
    buttons.current[index]?.focus()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1
    if (e.key === 'ArrowRight') select(index === last ? 0 : index + 1)
    else if (e.key === 'ArrowLeft') select(index === 0 ? last : index - 1)
    else if (e.key === 'Home') select(0)
    else if (e.key === 'End') select(last)
    else return
    e.preventDefault()
  }

  return (
    <div role="tablist" aria-label={ariaLabel} className={styles.tabs}>
      {tabs.map((tab, index) => {
        const selected = tab.value === value
        return (
          <button
            key={tab.value}
            ref={(el) => {
              buttons.current[index] = el
            }}
            id={tabId(id, tab.value)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId(id, tab.value)}
            tabIndex={selected ? 0 : -1}
            className={cx(styles.tab, selected && styles.selected)}
            onClick={() => onChange(tab.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

type TabPanelProps = {
  id: string
  value: string
  children: ReactNode
  className?: string
}

export function TabPanel({ id, value, children, className }: TabPanelProps) {
  return (
    <div
      id={panelId(id, value)}
      role="tabpanel"
      aria-labelledby={tabId(id, value)}
      tabIndex={0}
      className={cx(styles.panel, className)}
    >
      {children}
    </div>
  )
}
