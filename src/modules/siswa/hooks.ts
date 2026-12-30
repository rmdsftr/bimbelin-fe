import { useState } from 'react'
import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTutorMapelAll } from '@/modules/bahan-ajar'
import { notifyError, toErrorMessage } from '@/shared/api'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { siswaApi } from './api'
import type {
  CreatedSiswa,
  SiswaDetail,
  SiswaInput,
  SiswaListParams,
  SiswaStatus,
  SiswaTarif,
  SiswaTarifInput,
  SiswaTarifJenjang,
  SiswaTutor,
  TutorSiswaFilter,
} from './types'
import {
  hasErrors,
  validateSiswa,
  validateSiswaTarif,
  validateSiswaTutor,
  type SiswaErrors,
  type SiswaTarifErrors,
  type SiswaTutorErrors,
} from './validation'

export const siswaKeys = {
  all: ['siswa'] as const,
  lists: () => [...siswaKeys.all, 'list'] as const,
  list: (params: SiswaListParams) => [...siswaKeys.lists(), params] as const,
  tutor: (tutorId: string, filter: TutorSiswaFilter) => [...siswaKeys.all, 'tutor', tutorId, filter] as const,
  calon: (mapelId: string, search: string) => [...siswaKeys.all, 'calon', mapelId, search] as const,
  summary: () => [...siswaKeys.all, 'summary'] as const,
  detail: (id: string) => [...siswaKeys.all, 'detail', id] as const,
  tarif: (id: string) => [...siswaKeys.all, 'tarif', id] as const,
  sekolah: (search: string) => [...siswaKeys.all, 'sekolah', search] as const,
}

type Callbacks<T> = {
  onSuccess: (message: string, value: T) => void
  onError: (message: string) => void
}

export function useCreateSiswa({ onSuccess, onError }: Callbacks<CreatedSiswa>) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<SiswaErrors>({})

  const mutation = useMutation({
    mutationFn: siswaApi.create,
    onSuccess: ({ message, data }) => {
      onSuccess(message, data)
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

export function useUpdateSiswa(siswa: SiswaDetail, { onSuccess, onError }: Callbacks<SiswaDetail>) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<SiswaErrors>({})

  const mutation = useMutation({
    mutationFn: (input: SiswaInput) => siswaApi.update(siswa, input),
    onSuccess: ({ message, data }) => {
      onSuccess(message, data)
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

export function useUpdateSiswaStatus(id: string, { onSuccess, onError }: Callbacks<SiswaDetail>) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (status: SiswaStatus) => siswaApi.updateStatus(id, status),
    onSuccess: ({ message, data }) => {
      onSuccess(message, data)
      void queryClient.invalidateQueries({ queryKey: siswaKeys.all })
    },
    onError: (error) => notifyError(onError, error),
  })
  return { updateStatus: (status: SiswaStatus) => mutation.mutate(status), isPending: mutation.isPending }
}

export function useDeleteSiswa(id: string, { onSuccess, onError }: Pick<Callbacks<void>, 'onError'> & { onSuccess: (message: string) => void }) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => siswaApi.remove(id),
    onSuccess: ({ message }) => {
      onSuccess(message)
      queryClient.removeQueries({ queryKey: siswaKeys.detail(id) })
      void queryClient.invalidateQueries({ queryKey: siswaKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: siswaKeys.summary() })
    },
    onError: (error) => notifyError(onError, error),
  })
  return { remove: () => mutation.mutate(), isPending: mutation.isPending }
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

export function useTutorSiswa(tutorId: string, filter: TutorSiswaFilter) {
  const { data, error, isPending } = useQuery({
    queryKey: siswaKeys.tutor(tutorId, filter),
    queryFn: () => siswaApi.listAllTutor(tutorId, filter),
    enabled: tutorId !== '',
    placeholderData: keepPreviousData,
  })

  return {
    siswa: data ?? [],
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useMapelDiajar(tutorId: string) {
  const { mapel, isPending: isMapelPending, errorMessage: mapelError } = useTutorMapelAll(tutorId)
  const { siswa, isPending: isSiswaPending, errorMessage: siswaError } = useTutorSiswa(tutorId, { search: '' })

  const namaMapel = new Map(mapel.map((item) => [item.id, item.nama]))
  siswa.forEach((item) =>
    item.mapel.forEach(({ id, nama }) => {
      if (!namaMapel.has(id)) namaMapel.set(id, nama)
    }),
  )

  return {
    mapel: [...namaMapel]
      .map(([id, nama]) => ({
        id,
        nama,
        totalSiswa: siswa.filter((item) => item.mapel.some((diajar) => diajar.id === id)).length,
      }))
      .sort((a, b) => b.totalSiswa - a.totalSiswa),
    totalSiswa: siswa.length,
    isPending: isMapelPending || isSiswaPending,
    errorMessage: mapelError ?? siswaError,
  }
}

const SISWA_OPTION_LIMIT = 20

export function useSiswaOptions(search: string) {
  const term = search.trim()
  const keyword = useDebouncedValue(term, 300)
  const { data, error, isLoading } = useQuery({
    queryKey: [...siswaKeys.lists(), 'options', keyword],
    queryFn: () => siswaApi.list({ search: keyword, status: 'aktif', page: 1, pageSize: SISWA_OPTION_LIMIT }),
    placeholderData: keepPreviousData,
    enabled: keyword !== '',
  })

  return {
    siswa: keyword ? (data?.items ?? []) : [],
    isLoading: isLoading || term !== keyword,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useCalonSiswa(mapelId: string, search: string) {
  const term = search.trim()
  const keyword = useDebouncedValue(term, 300)
  const { data, error, isLoading } = useQuery({
    queryKey: siswaKeys.calon(mapelId, keyword),
    queryFn: () => siswaApi.listCalon(mapelId, keyword, SISWA_OPTION_LIMIT),
    placeholderData: (previous, query) => (query?.queryKey[2] === mapelId ? previous : undefined),
    enabled: mapelId !== '' && keyword !== '',
  })

  return {
    siswa: keyword ? (data ?? []) : [],
    isLoading: isLoading || term !== keyword,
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

export function useSiswaTarifJenjang(ids: string[]) {
  const details = useQueries({
    queries: ids.map((id) => ({ queryKey: siswaKeys.detail(id), queryFn: () => siswaApi.detail(id) })),
  })
  const tarif = useQueries({
    queries: ids.map((id) => ({ queryKey: siswaKeys.tarif(id), queryFn: () => siswaApi.tarif(id) })),
  })

  const siswa: SiswaTarifJenjang[] = ids.map((id, index) => {
    const detail = details[index]?.data
    const jenjangId = detail?.jenjangId ?? ''
    return {
      id,
      jenjangId,
      jenjang: detail?.jenjang ?? '',
      tarif: (tarif[index]?.data ?? []).filter((item) => item.jenjangId === jenjangId),
    }
  })

  return {
    siswa,
    isPending: details.some((query) => query.isPending) || tarif.some((query) => query.isPending),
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
      const { message } = await (editing ? siswaApi.updateTarif(editing.id, input) : siswaApi.createTarif(siswaId, input))
      return { message, value: input.mapel }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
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
      const { message } = await siswaApi.removeTarif(tarif.id)
      return { message, value: tarif }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: siswaKeys.tarif(siswaId) })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (tarif: SiswaTarif) => mutation.mutate(tarif), isPending: mutation.isPending }
}

export function useAddSiswaTutor(siswaId: string, mapelId: string, { onSuccess, onError }: Callbacks<void>) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<SiswaTutorErrors>({})

  const mutation = useMutation({
    mutationFn: (tutorIds: string[]) => siswaApi.addTutor(siswaId, mapelId, tutorIds),
    onSuccess: ({ message }) => {
      onSuccess(message)
      void queryClient.invalidateQueries({ queryKey: siswaKeys.tarif(siswaId) })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (tutorIds: string[]) => {
    const errors = validateSiswaTutor(tutorIds)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(tutorIds)
  }

  const clearFieldError = () => setFieldErrors({})

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export type SiswaTutorRemoval = { mapelId: string; mapel: string; tutor: SiswaTutor }

export function useRemoveSiswaTutor(siswaId: string, { onSuccess, onError }: Callbacks<SiswaTutorRemoval>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (removal: SiswaTutorRemoval) => {
      const { message } = await siswaApi.removeTutor(siswaId, removal.mapelId, removal.tutor.id)
      return { message, value: removal }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: siswaKeys.tarif(siswaId) })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (removal: SiswaTutorRemoval) => mutation.mutate(removal), isPending: mutation.isPending }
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
