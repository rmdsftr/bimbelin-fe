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
import { followAnchor } from '@/shared/lib/followAnchor'
import styles from './Combobox.module.css'

type ComboboxProps = Omit<ComponentProps<'input'>, 'prefix' | 'value' | 'onChange'> & {
  value: string
  onChange: (value: string) => void
  options: string[]
  prefix?: ReactNode
}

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
    return followAnchor(anchor, el)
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
