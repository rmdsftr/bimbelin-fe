import { useEffect, type RefObject } from 'react'

const KEYBOARD_MIN_HEIGHT = 40

export function useKeyboardFit(open: boolean, dialog: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const el = dialog.current
    const viewport = window.visualViewport
    if (!open || !el || !viewport) return

    const layout = document.createElement('div')
    layout.style.cssText = 'position: fixed; inset: 0; visibility: hidden; pointer-events: none'
    document.body.append(layout)

    const fit = () => {
      const height = layout.offsetHeight
      const covered = height - viewport.height * viewport.scale > KEYBOARD_MIN_HEIGHT
      const top = covered ? viewport.offsetTop : 0
      const bottom = covered ? Math.max(0, height - viewport.offsetTop - viewport.height) : 0
      el.style.setProperty('--covered-top', `${top}px`)
      el.style.setProperty('--covered-bottom', `${bottom}px`)
    }

    const revealField = () => {
      const focused = document.activeElement
      if (!focused || !el.contains(focused)) return
      const field = focused.closest('[popover]')
        ? el.querySelector('[aria-haspopup="listbox"][aria-expanded="true"]')
        : focused.closest('input, textarea')
      field?.scrollIntoView({ block: 'nearest' })
    }

    let visibleHeight = viewport.height * viewport.scale
    const handleResize = () => {
      const nextHeight = viewport.height * viewport.scale
      const shrunk = visibleHeight - nextHeight > KEYBOARD_MIN_HEIGHT
      if (shrunk || nextHeight > visibleHeight) visibleHeight = nextHeight
      fit()
      if (shrunk) revealField()
    }

    fit()
    viewport.addEventListener('resize', handleResize)
    viewport.addEventListener('scroll', fit)
    return () => {
      viewport.removeEventListener('resize', handleResize)
      viewport.removeEventListener('scroll', fit)
      layout.remove()
    }
  }, [open, dialog])
}
