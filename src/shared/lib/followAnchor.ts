const MENU_MAX_HEIGHT = 300
const GAP = 6

export function followAnchor(anchor: HTMLElement, menu: HTMLElement) {
  const viewport = window.visualViewport

  const position = () => {
    const rect = anchor.getBoundingClientRect()
    const top = viewport?.offsetTop ?? 0
    const bottom = top + (viewport?.height ?? window.innerHeight)
    const above = rect.top - top - GAP
    const below = bottom - rect.bottom - GAP
    const openUp = below < MENU_MAX_HEIGHT && above > below
    menu.style.left = `${rect.left}px`
    menu.style.width = `${rect.width}px`
    menu.style.top = openUp ? 'auto' : `${rect.bottom + GAP}px`
    menu.style.bottom = openUp ? `${window.innerHeight - rect.top + GAP}px` : 'auto'
    menu.style.maxHeight = `${Math.min(MENU_MAX_HEIGHT, (openUp ? above : below) - GAP)}px`
  }

  position()
  const observer = new ResizeObserver(position)
  observer.observe(anchor)
  window.addEventListener('resize', position)
  window.addEventListener('scroll', position, true)
  viewport?.addEventListener('resize', position)
  viewport?.addEventListener('scroll', position)
  return () => {
    observer.disconnect()
    window.removeEventListener('resize', position)
    window.removeEventListener('scroll', position, true)
    viewport?.removeEventListener('resize', position)
    viewport?.removeEventListener('scroll', position)
  }
}
