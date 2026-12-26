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
    menuEl.setAttribute('data-placement', below < needed && rect.top > below ? 'top' : 'bottom')

    menuEl.removeAttribute('data-align')
    const menuRect = menuEl.getBoundingClientRect()
    const viewport = document.documentElement.clientWidth
    if (menuRect.right > viewport - EDGE) menuEl.setAttribute('data-align', 'end')
    else if (menuRect.left < EDGE) menuEl.setAttribute('data-align', 'start')
  }, [open, anchor, menu])
}
