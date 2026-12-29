import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { X } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { followAnchor } from '@/shared/lib/followAnchor'
import styles from './MultiCombobox.module.css'

type MultiComboboxProps<T> = Omit<ComponentProps<'input'>, 'prefix' | 'value' | 'onChange'> & {
  selected: T[]
  options: T[]
  getKey: (item: T) => string
  getLabel: (item: T) => string
  renderOption?: (item: T) => ReactNode
  onAdd: (item: T) => void
  onRemove: (item: T) => void
  search: string
  onSearchChange: (search: string) => void
  prefix?: ReactNode
  invalid?: boolean
  loading?: boolean
  loadingText?: string
  emptyText?: string
}

export function MultiCombobox<T>({
  selected,
  options,
  getKey,
  getLabel,
  renderOption,
  onAdd,
  onRemove,
  search,
  onSearchChange,
  prefix,
  invalid = false,
  loading = false,
  loadingText = 'Memuat…',
  emptyText = 'Tidak ada hasil',
  className,
  onFocus,
  onKeyDown,
  ...props
}: MultiComboboxProps<T>) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const control = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const listId = useId()
  const optionId = (index: number) => `${listId}-${index}`
  const selectedKeys = new Set(selected.map(getKey))
  const available = options.filter((item) => !selectedKeys.has(getKey(item)))
  const hasOptions = available.length > 0
  const showMenu = open && search.trim() !== ''

  const close = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const add = (item: T) => {
    onAdd(item)
    onSearchChange('')
    setActiveIndex(-1)
    input.current?.focus()
  }

  useLayoutEffect(() => {
    const el = menu.current
    const anchor = control.current
    if (!showMenu || !el || !anchor) return

    el.showPopover()
    return followAnchor(anchor, el)
  }, [showMenu])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!control.current?.contains(target) && !menu.current?.contains(target)) close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (showMenu && activeIndex >= 0) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' })
  })

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    const last = available.length - 1
    if (e.key === 'ArrowDown') {
      if (!open) setOpen(true)
      setActiveIndex((i) => Math.min(last, i + 1))
    } else if (e.key === 'ArrowUp') {
      setActiveIndex((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && showMenu && available[activeIndex] !== undefined) {
      add(available[activeIndex])
    } else if (e.key === 'Escape' && showMenu) {
      e.stopPropagation()
      close()
    } else if (e.key === 'Backspace' && !search && selected.length > 0) {
      onRemove(selected[selected.length - 1])
    } else if (e.key === 'Tab') {
      close()
      return
    } else return
    e.preventDefault()
  }

  return (
    <>
      <div
        ref={control}
        className={cx(styles.control, invalid && styles.invalid, className)}
        onClick={(e) => {
          if (e.target === e.currentTarget) input.current?.focus()
        }}
      >
        {prefix && <span className={styles.affix}>{prefix}</span>}
        <ul className={styles.tags} aria-label="Terpilih">
          {selected.map((item) => (
            <li key={getKey(item)} className={styles.tag}>
              <span className={styles.tagLabel}>{getLabel(item)}</span>
              <button
                type="button"
                className={styles.remove}
                aria-label={`Hapus ${getLabel(item)}`}
                onClick={() => {
                  onRemove(item)
                  input.current?.focus()
                }}
              >
                <X />
              </button>
            </li>
          ))}
          <li className={styles.inputItem}>
            <input
              {...props}
              ref={input}
              className={styles.input}
              role="combobox"
              autoComplete="off"
              aria-autocomplete="list"
              aria-invalid={invalid || undefined}
              aria-expanded={showMenu}
              aria-controls={showMenu ? listId : undefined}
              aria-activedescendant={showMenu && activeIndex >= 0 ? optionId(activeIndex) : undefined}
              value={search}
              onChange={(e) => {
                onSearchChange(e.target.value)
                setOpen(true)
                setActiveIndex(-1)
              }}
              onFocus={(e) => {
                onFocus?.(e)
                setOpen(true)
              }}
              onKeyDown={handleKeyDown}
            />
          </li>
        </ul>
      </div>

      {showMenu && (
        <div ref={menu} popover="manual" className={styles.menu}>
          {hasOptions ? (
            <ul id={listId} role="listbox" aria-multiselectable="true" className={styles.list}>
              {available.map((item, index) => (
                <li
                  key={getKey(item)}
                  id={optionId(index)}
                  role="option"
                  aria-selected={false}
                  className={cx(styles.option, index === activeIndex && styles.active)}
                  onMouseMove={() => setActiveIndex(index)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => add(item)}
                >
                  {renderOption ? renderOption(item) : getLabel(item)}
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>{loading ? loadingText : emptyText}</p>
          )}
        </div>
      )}
    </>
  )
}
