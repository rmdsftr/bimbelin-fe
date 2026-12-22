import { useQuery } from '@tanstack/react-query'
import { isUnauthenticated } from '@/shared/api'
import { usersApi } from './api'

export const usersKeys = {
  all: ['users'] as const,
  me: () => [...usersKeys.all, 'me'] as const,
}

export const useMe = () =>
  useQuery({
    queryKey: usersKeys.me(),
    queryFn: usersApi.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

export function useSession() {
  const { data, error, isPending } = useMe()
  if (error && !isUnauthenticated(error)) throw error
  return { user: data, isPending }
}
