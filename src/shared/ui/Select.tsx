import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import styles from './Select.module.css'

type SelectOption = {
  value: string
  label: string
}

type SelectProps = {
  id?: string
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  prefix?: ReactNode
  searchable?: boolean
  searchPlaceholder?: string
  emptyText?: string
  invalid?: boolean
  'aria-describedby'?: string
  className?: string
}

const MENU_MAX_HEIGHT = 300
const GAP = 6

export function Select({
  id,
  options,
  value,
  onChange,
  placeholder = 'Pilih',
  prefix,
  searchable = false,
  searchPlaceholder = 'Cari…',
  emptyText = 'Tidak ada hasil',
  invalid = false,
  'aria-describedby': ariaDescribedBy,
  className,
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const listId = useId()
  const optionId = (index: number) => `${listId}-${index}`

  const selected = options.find((option) => option.value === value)
  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return keyword ? options.filter((option) => option.label.toLowerCase().includes(keyword)) : options
  }, [options, query])

  const openMenu = () => {
    setQuery('')
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)))
    setOpen(true)
  }

  const closeMenu = (refocus = true) => {
    setOpen(false)
    if (refocus) trigger.current?.focus()
  }

  const choose = (option: SelectOption) => {
    onChange(option.value)
    closeMenu()
  }

  useLayoutEffect(() => {
    const el = menu.current
    const button = trigger.current
    if (!open || !el || !button) return

    el.showPopover()
    const start = button.getBoundingClientRect()
    const openUp =
      window.innerHeight - start.bottom - GAP < MENU_MAX_HEIGHT && start.top > window.innerHeight - start.bottom

    const position = () => {
      const rect = button.getBoundingClientRect()
      el.style.left = `${rect.left}px`
      el.style.width = `${rect.width}px`
      if (openUp) {
        el.style.top = 'auto'
        el.style.bottom = `${window.innerHeight - rect.top + GAP}px`
        el.style.maxHeight = `${Math.min(MENU_MAX_HEIGHT, rect.top - GAP * 2)}px`
      } else {
        el.style.bottom = 'auto'
        el.style.top = `${rect.bottom + GAP}px`
        el.style.maxHeight = `${Math.min(MENU_MAX_HEIGHT, window.innerHeight - rect.bottom - GAP * 2)}px`
      }
    }

    position()
    ;(searchable ? search.current : list.current)?.focus({ preventScroll: true })
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [open, searchable])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!trigger.current?.contains(target) && !menu.current?.contains(target)) closeMenu(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (open) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' })
  })

  const handleMenuKeyDown = (e: KeyboardEvent) => {
    const last = filtered.length - 1
    if (e.key === 'ArrowDown') setActiveIndex((i) => Math.min(last, i + 1))
    else if (e.key === 'ArrowUp') setActiveIndex((i) => Math.max(0, i - 1))
    else if (e.key === 'Home') setActiveIndex(0)
    else if (e.key === 'End') setActiveIndex(Math.max(0, last))
    else if (e.key === 'Enter') {
      const option = filtered[activeIndex]
      if (option) choose(option)
    } else if (e.key === 'Escape') {
      e.stopPropagation()
      closeMenu()
    } else if (e.key === 'Tab') {
      closeMenu(false)
      return
    } else return
    e.preventDefault()
  }

  const handleTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      openMenu()
    }
  }

  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        className={cx(styles.control, invalid && styles.invalid, open && styles.open, className)}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={ariaDescribedBy}
      >
        {prefix && <span className={styles.affix}>{prefix}</span>}
        <span className={cx(styles.value, !selected && styles.placeholder)}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
      </button>

      {open && (
        <div ref={menu} popover="manual" className={styles.menu} onKeyDown={handleMenuKeyDown}>
          {searchable && (
            <div className={styles.search}>
              <Search aria-hidden="true" />
              <input
                ref={search}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                aria-controls={listId}
                aria-activedescendant={filtered[activeIndex] ? optionId(activeIndex) : undefined}
                autoComplete="off"
              />
            </div>
          )}

          <ul
            ref={list}
            id={listId}
            role="listbox"
            tabIndex={-1}
            className={styles.list}
            aria-activedescendant={!searchable && filtered[activeIndex] ? optionId(activeIndex) : undefined}
          >
            {filtered.map((option, index) => (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={option.value === value}
                className={cx(styles.option, index === activeIndex && styles.active)}
                onMouseMove={() => setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(option)}
              >
                <Check className={styles.check} aria-hidden="true" />
                <span className={styles.optionLabel}>{option.label}</span>
              </li>
            ))}
            {filtered.length === 0 && <li className={styles.empty}>{emptyText}</li>}
          </ul>
        </div>
      )}
    </>
  )
}
