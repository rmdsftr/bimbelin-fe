import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { toErrorMessage } from '@/shared/api'
import { logAktivitasApi } from './api'
import type { LogAktivitasParams } from './types'

export const logAktivitasKeys = {
  all: ['log-aktivitas'] as const,
  list: (params: LogAktivitasParams) => [...logAktivitasKeys.all, 'list', params] as const,
}

export function useLogAktivitas(params: LogAktivitasParams) {
  const { data, error, isPending } = useQuery({
    queryKey: logAktivitasKeys.list(params),
    queryFn: () => logAktivitasApi.list(params),
    placeholderData: keepPreviousData,
  })

  return {
    log: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}
