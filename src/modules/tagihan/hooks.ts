import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { notifyError, toErrorMessage } from '@/shared/api'
import { compressImage } from '@/shared/lib/compressImage'
import { validateFoto } from '@/shared/lib/foto'
import { honorApi, tagihanApi } from './api'
import type {
  CalonHonorParams,
  CalonTagihanParams,
  CatatPembayaranHonorInput,
  CatatPembayaranInput,
  CreateHonorInput,
  CreateTagihanInput,
  EditHonorInput,
  EditTagihanInput,
  HonorDetail,
  HonorListParams,
  TagihanDetail,
  TagihanListParams,
} from './types'
import {
  hasErrors,
  validateBuatHonor,
  validateBuatTagihan,
  validateCatatPembayaran,
  validateEditHonor,
  validateEditTagihan,
  validateTambahItemTagihan,
  type BuatHonorErrors,
  type BuatTagihanErrors,
  type CatatPembayaranErrors,
  type EditHonorErrors,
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
  siswa: (siswaId: string, params: TagihanListParams) => [...tagihanKeys.all, 'siswa', siswaId, params] as const,
}

export function useTagihanSiswaList(siswaId: string, params: TagihanListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: tagihanKeys.siswa(siswaId, params),
    queryFn: () => tagihanApi.siswaList(siswaId, params),
    placeholderData: keepPreviousData,
  })

  return {
    tagihan: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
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
    const errors = validateCatatPembayaran(input, {
      sisa: tagihan.sisa,
      tanggalDokumen: tagihan.tanggal,
      hariIni,
      jenis: 'tagihan',
    })
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof CatatPembayaranErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export const honorKeys = {
  all: ['honor'] as const,
  calon: (params: CalonHonorParams) => [...honorKeys.all, 'calon', params] as const,
  list: (params: HonorListParams) => [...honorKeys.all, 'list', params] as const,
  detail: (id: string) => [...honorKeys.all, 'detail', id] as const,
  tutor: (tutorId: string, params: HonorListParams) => [...honorKeys.all, 'tutor', tutorId, params] as const,
}

export function useHonorTutorList(tutorId: string | undefined, params: HonorListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: honorKeys.tutor(tutorId ?? '', params),
    queryFn: () => honorApi.tutorList(tutorId ?? '', params),
    enabled: Boolean(tutorId),
    placeholderData: keepPreviousData,
  })

  return {
    honor: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useHonorDetail(id: string) {
  const { data, error, isPending } = useQuery({
    queryKey: honorKeys.detail(id),
    queryFn: () => honorApi.detail(id),
  })

  return { honor: data, isPending, errorMessage: error ? toErrorMessage(error) : null }
}

export function useMuatUlangHonor(id: string) {
  const queryClient = useQueryClient()
  return () => void queryClient.invalidateQueries({ queryKey: honorKeys.detail(id) })
}

export function useCalonHonor(params: CalonHonorParams) {
  const { data, error, isPending } = useQuery({
    queryKey: honorKeys.calon(params),
    queryFn: () => honorApi.calon(params),
    placeholderData: keepPreviousData,
  })

  return {
    calon: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useHonorList(params: HonorListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: honorKeys.list(params),
    queryFn: () => honorApi.list(params),
    placeholderData: keepPreviousData,
  })

  return {
    honor: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useBuatHonor(subtotal: number, { onSuccess, onError }: Callbacks) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<BuatHonorErrors>({})

  const mutation = useMutation({
    mutationFn: honorApi.create,
    onSuccess: ({ message }) => {
      queryClient.invalidateQueries({ queryKey: honorKeys.all })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: CreateHonorInput) => {
    const errors = validateBuatHonor(input, subtotal)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof BuatHonorErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

const invalidateDaftarHonor = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: honorKeys.all, predicate: (query) => query.queryKey[1] !== 'detail' })

function useUbahHonor<TInput>(
  id: string,
  mutationFn: (input: TInput) => Promise<{ data: HonorDetail; message: string }>,
  { onSuccess, onError }: Callbacks,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: ({ data, message }) => {
      queryClient.setQueryData(honorKeys.detail(id), data)
      invalidateDaftarHonor(queryClient)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })
}

export function useFinalkanHonor(id: string, callbacks: Callbacks) {
  const mutation = useUbahHonor(id, () => honorApi.finalkan(id), callbacks)
  return { finalkan: () => mutation.mutate(undefined), isPending: mutation.isPending }
}

export function useEditHonor(honor: HonorDetail, callbacks: Callbacks) {
  const [fieldErrors, setFieldErrors] = useState<EditHonorErrors>({})
  const mutation = useUbahHonor(honor.id, (input: EditHonorInput) => honorApi.update(honor.id, input), callbacks)

  const submit = (input: EditHonorInput) => {
    const errors = validateEditHonor(input, honor.subtotal)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof EditHonorErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useTambahItemHonor(id: string, callbacks: Callbacks) {
  const [fieldErrors, setFieldErrors] = useState<TambahItemTagihanErrors>({})
  const mutation = useUbahHonor(id, (ids: string[]) => honorApi.tambahItem(id, ids), callbacks)

  const submit = (pertemuanTutorIds: string[]) => {
    const errors = validateTambahItemTagihan(pertemuanTutorIds)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(pertemuanTutorIds)
  }

  const clearFieldError = (field: keyof TambahItemTagihanErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useKeluarkanItemHonor(id: string, callbacks: Callbacks) {
  const mutation = useUbahHonor(id, (itemId: string) => honorApi.keluarkanItem(id, itemId), callbacks)
  return { keluarkan: (itemId: string) => mutation.mutate(itemId), isPending: mutation.isPending }
}

export function useHapusHonor(id: string, { onSuccess, onError }: Callbacks) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => honorApi.remove(id),
    onSuccess: ({ message }) => {
      queryClient.removeQueries({ queryKey: honorKeys.detail(id) })
      invalidateDaftarHonor(queryClient)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })
  return { hapus: () => mutation.mutate(), isPending: mutation.isPending }
}

export function useCalonPertemuanTutor(tutorId: string, namaTutor: string) {
  const { calon, isPending, errorMessage } = useCalonHonor({ search: namaTutor, page: 1, pageSize: 100 })
  return {
    pertemuan: calon.find((item) => item.tutorId === tutorId)?.pertemuan ?? [],
    isPending,
    errorMessage,
  }
}

export function useCatatPembayaranHonor(honor: HonorDetail, hariIni: string, callbacks: Callbacks) {
  const [fieldErrors, setFieldErrors] = useState<CatatPembayaranErrors>({})
  const mutation = useUbahHonor(
    honor.id,
    (input: CatatPembayaranHonorInput) => honorApi.catatPembayaran(honor.id, input),
    callbacks,
  )

  const submit = (input: CatatPembayaranHonorInput) => {
    const errors = validateCatatPembayaran(input, {
      sisa: honor.sisa,
      tanggalDokumen: honor.tanggal,
      hariIni,
      jenis: 'honor',
    })
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof CatatPembayaranErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useBuktiPembayaran() {
  const [bukti, setBukti] = useState<File | null>(null)
  const [error, setError] = useState<string>()
  const [memproses, setMemproses] = useState(false)

  const pilih = async (file: File) => {
    setMemproses(true)
    const { valid, errors } = validateFoto([await compressImage(file)])
    setMemproses(false)
    setError(errors[0])
    if (valid.length > 0) setBukti(valid[0])
  }

  const hapus = () => {
    setBukti(null)
    setError(undefined)
  }

  return { bukti, error, memproses, pilih, hapus }
}
