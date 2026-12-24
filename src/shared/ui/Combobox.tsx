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
import { cx } from '@/shared/lib/cx'
import styles from './Combobox.module.css'

type ComboboxProps = Omit<ComponentProps<'input'>, 'prefix' | 'value' | 'onChange'> & {
  value: string
  onChange: (value: string) => void
  options: string[]
  prefix?: ReactNode
}

const MENU_MAX_HEIGHT = 300
const GAP = 6

export function Combobox({
  value,
  onChange,
  options,
  prefix,
  className,
  onFocus,
  onKeyDown,
  ...props
}: ComboboxProps) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const control = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLUListElement>(null)
  const listId = useId()
  const optionId = (index: number) => `${listId}-${index}`
  const expanded = open && options.length > 0

  const close = () => {
    setOpen(false)
    setActiveIndex(-1)
  }

  const choose = (option: string) => {
    onChange(option)
    close()
  }

  useLayoutEffect(() => {
    const el = menu.current
    const anchor = control.current
    if (!expanded || !el || !anchor) return

    el.showPopover()
    const position = () => {
      const rect = anchor.getBoundingClientRect()
      const openUp =
        window.innerHeight - rect.bottom - GAP < MENU_MAX_HEIGHT && rect.top > window.innerHeight - rect.bottom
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
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [expanded])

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
    if (expanded && activeIndex >= 0) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' })
  })

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    const last = options.length - 1
    if (e.key === 'ArrowDown') {
      if (!open) setOpen(true)
      setActiveIndex((i) => Math.min(last, i + 1))
    } else if (e.key === 'ArrowUp') {
      setActiveIndex((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && expanded && options[activeIndex] !== undefined) {
      choose(options[activeIndex])
    } else if (e.key === 'Escape' && expanded) {
      e.stopPropagation()
      close()
    } else if (e.key === 'Tab') {
      close()
      return
    } else return
    e.preventDefault()
  }

  return (
    <>
      <div ref={control} className={cx(styles.control, className)}>
        {prefix && <span className={styles.affix}>{prefix}</span>}
        <input
          {...props}
          className={styles.input}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-activedescendant={expanded && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
            setOpen(true)
            setActiveIndex(-1)
          }}
          onFocus={(e) => {
            onFocus?.(e)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {expanded && (
        <ul ref={menu} id={listId} popover="manual" role="listbox" className={styles.menu}>
          {options.map((option, index) => (
            <li
              key={option}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className={cx(styles.option, index === activeIndex && styles.active)}
              onMouseMove={() => setActiveIndex(index)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(option)}
            >
              <span className={styles.optionLabel}>{option}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
