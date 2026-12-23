import { useSyncExternalStore } from 'react'
import { getToasts, subscribeToasts } from '@/shared/lib/toast'

export function useToasts() {
  return useSyncExternalStore(subscribeToasts, getToasts)
}
