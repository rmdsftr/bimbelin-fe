import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'

type SortableOptions<T> = {
  getId: (item: T) => string
  onReorder: (items: T[]) => void
  getLabel?: (item: T) => string
}

type DragState = {
  id: string
  from: number
  to: number
  startY: number
  offset: number
  heights: number[]
  centers: number[]
}

const move = <T,>(items: T[], from: number, to: number) => {
  const next = [...items]
  const [item] = next.splice(from, 1)
  if (item !== undefined) next.splice(to, 0, item)
  return next
}

export function useSortable<T>(items: T[], { getId, onReorder, getLabel }: SortableOptions<T>) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const rows = useRef(new Map<string, HTMLElement>())
  const handles = useRef(new Map<string, HTMLElement>())

  const commit = (from: number, to: number, focusId?: string) => {
    if (from === to) return
    onReorder(move(items, from, to))
    if (focusId) requestAnimationFrame(() => handles.current.get(focusId)?.focus())
  }

  const rowStyle = (index: number): CSSProperties | undefined => {
    if (!drag) return undefined
    if (index === drag.from) return { transform: `translateY(${drag.offset}px)`, transition: 'none' }
    const shift = drag.heights[drag.from] ?? 0
    if (drag.from < drag.to && index > drag.from && index <= drag.to) return { transform: `translateY(${-shift}px)` }
    if (drag.from > drag.to && index >= drag.to && index < drag.from) return { transform: `translateY(${shift}px)` }
    return undefined
  }

  const getRowProps = (item: T, index: number) => {
    const id = getId(item)
    return {
      ref: (el: HTMLElement | null) => {
        if (el) rows.current.set(id, el)
        else rows.current.delete(id)
      },
      style: rowStyle(index),
      'data-dragging': drag?.id === id || undefined,
    }
  }

  const getHandleProps = (item: T, index: number) => {
    const id = getId(item)
    const label = getLabel?.(item) ?? id

    return {
      ref: (el: HTMLElement | null) => {
        if (el) handles.current.set(id, el)
        else handles.current.delete(id)
      },
      'aria-label': `Ubah urutan ${label}, posisi ${index + 1} dari ${items.length}. Tekan panah atas atau bawah untuk memindahkan.`,
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        const rects = items.map((it) => rows.current.get(getId(it))?.getBoundingClientRect())
        setDrag({
          id,
          from: index,
          to: index,
          startY: e.clientY,
          offset: 0,
          heights: rects.map((r) => r?.height ?? 0),
          centers: rects.map((r) => (r ? r.top + r.height / 2 : 0)),
        })
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        if (!drag || drag.id !== id) return
        const offset = e.clientY - drag.startY
        const center = (drag.centers[drag.from] ?? 0) + offset
        let to = drag.from
        drag.centers.forEach((c, i) => {
          if (i < drag.from && center < c) to = Math.min(to, i)
          if (i > drag.from && center > c) to = Math.max(to, i)
        })
        setDrag({ ...drag, offset, to })
      },
      onPointerUp: () => {
        if (!drag || drag.id !== id) return
        const { from, to } = drag
        setDrag(null)
        commit(from, to)
      },
      onPointerCancel: () => setDrag(null),
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        if (e.key === 'ArrowUp' && index > 0) commit(index, index - 1, id)
        else if (e.key === 'ArrowDown' && index < items.length - 1) commit(index, index + 1, id)
        else return
        e.preventDefault()
      },
    }
  }

  return { getRowProps, getHandleProps, isDragging: drag !== null }
}
