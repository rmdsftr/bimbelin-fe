import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { notifyError, toErrorMessage } from '@/shared/api'
import { pertemuanApi } from './api'
import type {
  CreatedPertemuan,
  EditSiswaPertemuanInput,
  EditTutorPertemuanInput,
  PertemuanDetail,
  PertemuanInput,
  PertemuanListParams,
  PertemuanMateri,
  PertemuanSiswa,
  PertemuanTutor,
  TutorHonorInput,
} from './types'
import {
  hasErrors,
  validateEditSiswaPertemuan,
  validateEditTutorPertemuan,
  validateMateriPertemuan,
  validatePertemuan,
  validateTambahSiswaPertemuan,
  validateTambahTutorPertemuan,
  type EditSiswaPertemuanErrors,
  type EditTutorPertemuanErrors,
  type MateriPertemuanErrors,
  type PertemuanErrors,
  type TambahSiswaPertemuanErrors,
  type TambahTutorPertemuanErrors,
} from './validation'

export const pertemuanKeys = {
  all: ['pertemuan'] as const,
  lists: () => [...pertemuanKeys.all, 'list'] as const,
  list: (params: PertemuanListParams) => [...pertemuanKeys.lists(), params] as const,
  tutorList: (tutorId: string, params: PertemuanListParams) =>
    [...pertemuanKeys.lists(), 'tutor', tutorId, params] as const,
  detail: (id: string) => [...pertemuanKeys.all, 'detail', id] as const,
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

export function usePertemuanTutorList(tutorId: string, params: PertemuanListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: pertemuanKeys.tutorList(tutorId, params),
    queryFn: () => pertemuanApi.listByTutor(tutorId, params),
    placeholderData: keepPreviousData,
    enabled: tutorId !== '',
  })

  return {
    pertemuan: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function usePertemuanDetail(id: string) {
  const { data, error, isPending } = useQuery({
    queryKey: pertemuanKeys.detail(id),
    queryFn: () => pertemuanApi.detail(id),
  })

  return {
    pertemuan: data,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

type Callbacks<T> = {
  onSuccess: (value: T) => void
  onError: (message: string) => void
}

export function useCreatePertemuan({ onSuccess, onError }: Callbacks<CreatedPertemuan>) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<PertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: pertemuanApi.create,
    onSuccess: (created) => {
      onSuccess(created)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: PertemuanInput, totalTarif: number) => {
    const errors = validatePertemuan(input, totalTarif)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof PertemuanErrors) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

const setDetailMateri = (queryClient: QueryClient, pertemuanId: string, materi: PertemuanMateri[]) =>
  queryClient.setQueryData<PertemuanDetail>(pertemuanKeys.detail(pertemuanId), (current) =>
    current ? { ...current, materi } : current,
  )

export function useReorderMateriPertemuan(pertemuanId: string, { onSuccess, onError }: Callbacks<void>) {
  const queryClient = useQueryClient()
  const key = pertemuanKeys.detail(pertemuanId)

  const mutation = useMutation({
    mutationFn: (items: PertemuanMateri[]) =>
      pertemuanApi.updateMateri(
        pertemuanId,
        items.map((item) => item.id),
      ),
    onMutate: async (items) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<PertemuanDetail>(key)
      setDetailMateri(queryClient, pertemuanId, items)
      return { previous }
    },
    onError: (error, _items, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
      notifyError(onError, error)
    },
    onSuccess: (materi) => {
      setDetailMateri(queryClient, pertemuanId, materi)
      onSuccess()
    },
  })

  return { reorder: (items: PertemuanMateri[]) => mutation.mutate(items) }
}

export function useHapusMateriPertemuan(
  pertemuanId: string,
  materi: PertemuanMateri[],
  { onSuccess, onError }: Callbacks<PertemuanMateri>,
) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (target: PertemuanMateri) => ({
      target,
      materi: await pertemuanApi.updateMateri(
        pertemuanId,
        materi.filter((item) => item.id !== target.id).map((item) => item.id),
      ),
    }),
    onSuccess: ({ target, materi: next }) => {
      setDetailMateri(queryClient, pertemuanId, next)
      onSuccess(target)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (target: PertemuanMateri) => mutation.mutate(target), isPending: mutation.isPending }
}

export function useTambahSiswaPertemuan(
  pertemuanId: string,
  existingCount: number,
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<TambahSiswaPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: (siswaIds: string[]) => pertemuanApi.addSiswa(pertemuanId, siswaIds),
    onSuccess: (detail) => {
      onSuccess()
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), detail)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (siswaIds: string[]) => {
    const errors = validateTambahSiswaPertemuan(siswaIds.length, existingCount + siswaIds.length)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(siswaIds)
  }

  const clearFieldError = () => setFieldErrors({})

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useEditSiswaPertemuan(
  pertemuanId: string,
  siswa: PertemuanSiswa,
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<EditSiswaPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: (input: EditSiswaPertemuanInput) => pertemuanApi.updateSiswa(pertemuanId, siswa.siswaId, input),
    onSuccess: (detail) => {
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), detail)
      onSuccess()
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: EditSiswaPertemuanInput) => {
    const errors = validateEditSiswaPertemuan(input, siswa.tarif)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof EditSiswaPertemuanErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useTambahTutorPertemuan(
  pertemuanId: string,
  {
    existingCount,
    bagiHasilTutor,
    totalPertemuan,
  }: { existingCount: number; bagiHasilTutor: number; totalPertemuan: number },
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<TambahTutorPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: (tutor: TutorHonorInput[]) => pertemuanApi.addTutor(pertemuanId, tutor),
    onSuccess: (detail) => {
      onSuccess()
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), detail)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (tutor: TutorHonorInput[]) => {
    const errors = validateTambahTutorPertemuan(tutor, existingCount, bagiHasilTutor, totalPertemuan)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(tutor)
  }

  const clearFieldError = (field?: keyof TambahTutorPertemuanErrors) =>
    setFieldErrors((prev) => (field ? { ...prev, [field]: undefined } : {}))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useEditTutorPertemuan(
  pertemuanId: string,
  tutor: PertemuanTutor,
  { otherTotalHonor, totalPertemuan }: { otherTotalHonor: number; totalPertemuan: number },
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<EditTutorPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: (input: EditTutorPertemuanInput) => pertemuanApi.updateTutor(pertemuanId, tutor.tutorId, input),
    onSuccess: (detail) => {
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), detail)
      onSuccess()
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: EditTutorPertemuanInput) => {
    const errors = validateEditTutorPertemuan(input, otherTotalHonor, totalPertemuan)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof EditTutorPertemuanErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useHapusTutorPertemuan(pertemuanId: string, { onSuccess, onError }: Callbacks<PertemuanTutor>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (target: PertemuanTutor) => ({
      target,
      detail: await pertemuanApi.removeTutor(pertemuanId, target.tutorId),
    }),
    onSuccess: ({ target, detail }) => {
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), detail)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(target)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (target: PertemuanTutor) => mutation.mutate(target), isPending: mutation.isPending }
}

export function useHapusSiswaPertemuan(pertemuanId: string, { onSuccess, onError }: Callbacks<PertemuanSiswa>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (target: PertemuanSiswa) => ({
      target,
      detail: await pertemuanApi.removeSiswa(pertemuanId, target.siswaId),
    }),
    onSuccess: ({ target, detail }) => {
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), detail)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(target)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (target: PertemuanSiswa) => mutation.mutate(target), isPending: mutation.isPending }
}

export function useTambahMateriPertemuan(
  pertemuanId: string,
  existingIds: string[],
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<MateriPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: (materiIds: string[]) => pertemuanApi.updateMateri(pertemuanId, materiIds),
    onSuccess: (materi) => {
      onSuccess()
      setDetailMateri(queryClient, pertemuanId, materi)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (baru: string[]) => {
    const materiIds = [...existingIds, ...baru]
    const errors = validateMateriPertemuan(baru, materiIds.length)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(materiIds)
  }

  const clearFieldError = () => setFieldErrors({})

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}
