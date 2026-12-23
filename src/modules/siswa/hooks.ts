import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { toErrorMessage } from '@/shared/api'
import { siswaApi } from './api'
import type { SiswaListParams } from './types'

export const siswaKeys = {
  all: ['siswa'] as const,
  lists: () => [...siswaKeys.all, 'list'] as const,
  list: (params: SiswaListParams) => [...siswaKeys.lists(), params] as const,
  summary: () => [...siswaKeys.all, 'summary'] as const,
}

export function useSiswaSummary() {
  const { data, error, isPending } = useQuery({
    queryKey: siswaKeys.summary(),
    queryFn: siswaApi.summary,
  })

  return {
    summary: data,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useSiswaList(params: SiswaListParams) {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: siswaKeys.list(params),
    queryFn: () => siswaApi.list(params),
    placeholderData: keepPreviousData,
  })

  return {
    siswa: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    isFetching,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}
