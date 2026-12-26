import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { notifyError, toErrorMessage } from '@/shared/api'
import { tagihanApi } from './api'
import type {
  CalonTagihanParams,
  CatatPembayaranInput,
  CreateTagihanInput,
  EditTagihanInput,
  TagihanDetail,
  TagihanListParams,
} from './types'
import {
  hasErrors,
  validateBuatTagihan,
  validateCatatPembayaran,
  validateEditTagihan,
  validateTambahItemTagihan,
  type BuatTagihanErrors,
  type CatatPembayaranErrors,
  type EditTagihanErrors,
  type TambahItemTagihanErrors,
} from './validation'

type Callbacks = {
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export const tagihanKeys = {
  all: ['tagihan'] as const,
  calon: (params: CalonTagihanParams) => [...tagihanKeys.all, 'calon', params] as const,
  list: (params: TagihanListParams) => [...tagihanKeys.all, 'list', params] as const,
  detail: (id: string) => [...tagihanKeys.all, 'detail', id] as const,
}

export function useTagihanDetail(id: string) {
  const { data, error, isPending } = useQuery({
    queryKey: tagihanKeys.detail(id),
    queryFn: () => tagihanApi.detail(id),
  })

  return { tagihan: data, isPending, errorMessage: error ? toErrorMessage(error) : null }
}

export function useTagihanList(params: TagihanListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: tagihanKeys.list(params),
    queryFn: () => tagihanApi.list(params),
    placeholderData: keepPreviousData,
  })

  return {
    tagihan: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useCalonTagihan(params: CalonTagihanParams) {
  const { data, error, isPending } = useQuery({
    queryKey: tagihanKeys.calon(params),
    queryFn: () => tagihanApi.calon(params),
    placeholderData: keepPreviousData,
  })

  return {
    calon: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useBuatTagihan(subtotal: number, { onSuccess, onError }: Callbacks) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<BuatTagihanErrors>({})

  const mutation = useMutation({
    mutationFn: tagihanApi.create,
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: tagihanKeys.all })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: CreateTagihanInput) => {
    const errors = validateBuatTagihan(input, subtotal)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof BuatTagihanErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

const invalidateDaftar = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: tagihanKeys.all, predicate: (query) => query.queryKey[1] !== 'detail' })

function useUbahTagihan<TInput>(
  id: string,
  mutationFn: (input: TInput) => Promise<{ data: TagihanDetail; message: string }>,
  { onSuccess, onError }: Callbacks,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: ({ data, message }) => {
      queryClient.setQueryData(tagihanKeys.detail(id), data)
      invalidateDaftar(queryClient)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })
}

export function useFinalkanTagihan(id: string, callbacks: Callbacks) {
  const mutation = useUbahTagihan(id, () => tagihanApi.finalkan(id), callbacks)
  return { finalkan: () => mutation.mutate(undefined), isPending: mutation.isPending }
}

export function useEditTagihan(tagihan: TagihanDetail, callbacks: Callbacks) {
  const [fieldErrors, setFieldErrors] = useState<EditTagihanErrors>({})
  const mutation = useUbahTagihan(tagihan.id, (input: EditTagihanInput) => tagihanApi.update(tagihan.id, input), callbacks)

  const submit = (input: EditTagihanInput) => {
    const errors = validateEditTagihan(input, tagihan.subtotal)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof EditTagihanErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useTambahItemTagihan(id: string, callbacks: Callbacks) {
  const [fieldErrors, setFieldErrors] = useState<TambahItemTagihanErrors>({})
  const mutation = useUbahTagihan(id, (ids: string[]) => tagihanApi.tambahItem(id, ids), callbacks)

  const submit = (pertemuanSiswaIds: string[]) => {
    const errors = validateTambahItemTagihan(pertemuanSiswaIds)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(pertemuanSiswaIds)
  }

  const clearFieldError = (field: keyof TambahItemTagihanErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useKeluarkanItemTagihan(id: string, callbacks: Callbacks) {
  const mutation = useUbahTagihan(id, (itemId: string) => tagihanApi.keluarkanItem(id, itemId), callbacks)
  return { keluarkan: (itemId: string) => mutation.mutate(itemId), isPending: mutation.isPending }
}

export function useHapusTagihan(id: string, { onSuccess, onError }: Callbacks) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => tagihanApi.remove(id),
    onSuccess: ({ message }) => {
      queryClient.removeQueries({ queryKey: tagihanKeys.detail(id) })
      invalidateDaftar(queryClient)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })
  return { hapus: () => mutation.mutate(), isPending: mutation.isPending }
}

export function useCalonPertemuanSiswa(siswaId: string, namaSiswa: string) {
  const { calon, isPending, errorMessage } = useCalonTagihan({ search: namaSiswa, page: 1, pageSize: 100 })
  return {
    pertemuan: calon.find((item) => item.siswaId === siswaId)?.pertemuan ?? [],
    isPending,
    errorMessage,
  }
}

export function useCatatPembayaran(tagihan: TagihanDetail, hariIni: string, callbacks: Callbacks) {
  const [fieldErrors, setFieldErrors] = useState<CatatPembayaranErrors>({})
  const mutation = useUbahTagihan(
    tagihan.id,
    (input: CatatPembayaranInput) => tagihanApi.catatPembayaran(tagihan.id, input),
    callbacks,
  )

  const submit = (input: CatatPembayaranInput) => {
    const errors = validateCatatPembayaran(input, { sisa: tagihan.sisa, tanggalTagihan: tagihan.tanggal, hariIni })
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof CatatPembayaranErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}
