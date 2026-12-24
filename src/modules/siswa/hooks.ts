import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notifyError, toErrorMessage } from '@/shared/api'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { siswaApi } from './api'
import type { CreatedSiswa, SiswaInput, SiswaListParams, SiswaTarif, SiswaTarifInput } from './types'
import {
  hasErrors,
  validateSiswa,
  validateSiswaTarif,
  type SiswaErrors,
  type SiswaTarifErrors,
} from './validation'

export const siswaKeys = {
  all: ['siswa'] as const,
  lists: () => [...siswaKeys.all, 'list'] as const,
  list: (params: SiswaListParams) => [...siswaKeys.lists(), params] as const,
  summary: () => [...siswaKeys.all, 'summary'] as const,
  detail: (id: string) => [...siswaKeys.all, 'detail', id] as const,
  tarif: (id: string) => [...siswaKeys.all, 'tarif', id] as const,
  sekolah: (search: string) => [...siswaKeys.all, 'sekolah', search] as const,
}

type Callbacks<T> = {
  onSuccess: (value: T) => void
  onError: (message: string) => void
}

export function useCreateSiswa({ onSuccess, onError }: Callbacks<CreatedSiswa>) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<SiswaErrors>({})

  const mutation = useMutation({
    mutationFn: siswaApi.create,
    onSuccess: (siswa) => {
      onSuccess(siswa)
      void queryClient.invalidateQueries({ queryKey: siswaKeys.all })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: SiswaInput) => {
    const errors = validateSiswa(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof SiswaInput) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useSekolahSuggestions(search: string, enabled: boolean) {
  const keyword = useDebouncedValue(search.trim(), 300)
  const { data } = useQuery({
    queryKey: siswaKeys.sekolah(keyword),
    queryFn: () => siswaApi.sekolah(keyword),
    placeholderData: keepPreviousData,
    enabled,
  })

  return { sekolah: data ?? [] }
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

export function useSiswaTarif(id: string) {
  const { data, error, isPending } = useQuery({
    queryKey: siswaKeys.tarif(id),
    queryFn: () => siswaApi.tarif(id),
  })

  return {
    tarif: data ?? [],
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useSaveSiswaTarif(
  siswaId: string,
  editing: SiswaTarif | null,
  { onSuccess, onError }: Callbacks<string>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<SiswaTarifErrors>({})

  const mutation = useMutation({
    mutationFn: async (input: SiswaTarifInput) => {
      await (editing ? siswaApi.updateTarif(editing.id, input) : siswaApi.createTarif(siswaId, input))
      return input.mapel
    },
    onSuccess: (mapel) => {
      onSuccess(mapel)
      void queryClient.invalidateQueries({ queryKey: siswaKeys.tarif(siswaId) })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: SiswaTarifInput) => {
    const errors = validateSiswaTarif(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof SiswaTarifErrors) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useRemoveSiswaTarif(siswaId: string, { onSuccess, onError }: Callbacks<SiswaTarif>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (tarif: SiswaTarif) => {
      await siswaApi.removeTarif(tarif.id)
      return tarif
    },
    onSuccess: (tarif) => {
      onSuccess(tarif)
      void queryClient.invalidateQueries({ queryKey: siswaKeys.tarif(siswaId) })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (tarif: SiswaTarif) => mutation.mutate(tarif), isPending: mutation.isPending }
}

export function useSiswaDetail(id: string) {
  const { data, error, isPending } = useQuery({
    queryKey: siswaKeys.detail(id),
    queryFn: () => siswaApi.detail(id),
  })

  return {
    siswa: data,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}
