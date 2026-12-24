import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { toErrorMessage } from '@/shared/api'
import { pertemuanApi } from './api'
import type { PertemuanListParams } from './types'

export const pertemuanKeys = {
  all: ['pertemuan'] as const,
  lists: () => [...pertemuanKeys.all, 'list'] as const,
  list: (params: PertemuanListParams) => [...pertemuanKeys.lists(), params] as const,
}

export function usePertemuanList(params: PertemuanListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: pertemuanKeys.list(params),
    queryFn: () => pertemuanApi.list(params),
    placeholderData: keepPreviousData,
  })

  return {
    pertemuan: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}
