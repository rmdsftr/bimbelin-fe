import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useMenuPlacement } from '@/shared/hooks/useMenuPlacement'
import { cx } from '@/shared/lib/cx'
import { Chip } from '@/shared/ui/Chip'
import styles from './FilterDropdown.module.css'

type FilterOption<T> = {
  value: T
  label: string
}

type FilterDropdownProps<T> = {
  label: string
  options: FilterOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

export function FilterDropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: FilterDropdownProps<T>) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const menuId = useId()
  useMenuPlacement(open, root, menu)
  const selected = options.find((option) => option.value === value) ?? options[0]
  const isFiltered = value !== options[0]?.value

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
    <div ref={root} className={cx(styles.root, className)}>
      <Chip
        selected={isFiltered}
        className={styles.trigger}
        onClick={() => setOpen((o) => !o)}
        aria-pressed={undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
      >
        <span className={styles.label}>{label}:</span>
        <span className={styles.value}>{selected?.label}</span>
        <ChevronDown className={styles.chevron} />
      </Chip>

      {open && (
        <div ref={menu} id={menuId} className={styles.menu} role="menu" aria-label={label}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={option.value === value}
              className={styles.option}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              <Check className={styles.check} />
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
