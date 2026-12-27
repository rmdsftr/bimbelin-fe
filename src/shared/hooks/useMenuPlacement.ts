import { useLayoutEffect, type RefObject } from 'react'

const GAP = 6
const EDGE = 8

export function useMenuPlacement(open: boolean, anchor: RefObject<HTMLElement | null>, menu: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const anchorEl = anchor.current
    const menuEl = menu.current
    if (!open || !anchorEl || !menuEl) return
    const rect = anchorEl.getBoundingClientRect()
    const below = window.innerHeight - rect.bottom
    const needed = menuEl.offsetHeight + GAP
    const placement = below < needed && rect.top > below ? 'top' : 'bottom'
    menuEl.setAttribute('data-placement', placement)

    const container = menuEl.offsetParent
    if (container && container !== anchorEl) {
      const box = container.getBoundingClientRect()
      menuEl.style.setProperty('min-width', `max(180px, ${rect.width}px)`)
      const left = Math.max(Math.min(rect.left, box.right - menuEl.offsetWidth), box.left)
      menuEl.style.setProperty('left', `${left - box.left}px`)
      menuEl.style.setProperty('right', 'auto')
      menuEl.style.setProperty('top', placement === 'bottom' ? `${rect.bottom - box.top + GAP}px` : 'auto')
      menuEl.style.setProperty('bottom', placement === 'top' ? `${box.bottom - rect.top + GAP}px` : 'auto')
      return
    }

    menuEl.removeAttribute('data-align')
    const menuRect = menuEl.getBoundingClientRect()
    const viewport = document.documentElement.clientWidth
    if (menuRect.right > viewport - EDGE) menuEl.setAttribute('data-align', 'end')
    else if (menuRect.left < EDGE) menuEl.setAttribute('data-align', 'start')
  }, [open, anchor, menu])
}
