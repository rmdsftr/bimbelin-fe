export type ToastTone = 'success' | 'danger' | 'info'

export type Toast = {
  id: number
  tone: ToastTone
  message: string
  entered: boolean
}

const DURATION = 4000
const MAX_TOASTS = 3

let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()
const timers = new Map<number, ReturnType<typeof setTimeout>>()

function emit(next: Toast[]) {
  toasts = next
  listeners.forEach((listener) => listener())
}

export function dismissToast(id: number) {
  clearTimeout(timers.get(id))
  timers.delete(id)
  emit(toasts.filter((t) => t.id !== id))
}

export function markToastEntered(id: number) {
  if (!toasts.some((t) => t.id === id && !t.entered)) return
  emit(toasts.map((t) => (t.id === id ? { ...t, entered: true } : t)))
}

function show(tone: ToastTone, message: string) {
  const id = nextId++
  const next = [...toasts, { id, tone, message, entered: false }]
  next.slice(0, Math.max(0, next.length - MAX_TOASTS)).forEach((t) => {
    clearTimeout(timers.get(t.id))
    timers.delete(t.id)
  })
  emit(next.slice(-MAX_TOASTS))
  timers.set(
    id,
    setTimeout(() => dismissToast(id), DURATION),
  )
  return id
}

export const toast = {
  success: (message: string) => show('success', message),
  error: (message: string) => show('danger', message),
  info: (message: string) => show('info', message),
}

export const getToasts = () => toasts

export function subscribeToasts(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
