import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notifyError, toErrorMessage } from '@/shared/api'
import { jenjangApi, mapelApi, materiApi, toInactiveMapel, tutorApi } from './api'
import type {
  Jenjang,
  JenjangInput,
  JenjangList,
  JenjangListParams,
  Mapel,
  MapelInput,
  MapelListParams,
  MapelRef,
  MapelStatus,
  Materi,
  MateriFilter,
  MateriInput,
  MateriList,
  MapelTutorParams,
  TutorMapelInput,
  TutorMapelParams,
  TutorMapelRemoval,
  TutorMapelResult,
} from './types'
import {
  hasErrors,
  validateJenjang,
  validateMapel,
  validateMateri,
  validateTutorMapel,
  type JenjangErrors,
  type MapelErrors,
  type MateriErrors,
  type TutorMapelErrors,
} from './validation'

export const bahanAjarKeys = {
  all: ['bahan-ajar'] as const,
  jenjang: () => [...bahanAjarKeys.all, 'jenjang'] as const,
  mapel: () => [...bahanAjarKeys.all, 'mapel'] as const,
  materi: () => [...bahanAjarKeys.all, 'materi'] as const,
  tutor: () => [...bahanAjarKeys.all, 'tutor'] as const,
}

type Callbacks<T> = {
  onSuccess: (message: string, value: T) => void
  onError: (message: string) => void
}

function useFieldErrors<E extends Record<string, string | undefined>>() {
  const [fieldErrors, setFieldErrors] = useState<E>({} as E)
  const clearFieldError = (field: keyof E) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
  return { fieldErrors, setFieldErrors, clearFieldError }
}

export function useJenjangList() {
  const { data, error, isPending } = useQuery({
    queryKey: [...bahanAjarKeys.jenjang(), 'all'],
    queryFn: jenjangApi.listAll,
  })
  return { jenjang: data ?? [], isPending, errorMessage: error ? toErrorMessage(error) : null }
}

const jenjangPageKey = (params: JenjangListParams) => [...bahanAjarKeys.jenjang(), 'page', params]

export function useJenjangPage(params: JenjangListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: jenjangPageKey(params),
    queryFn: () => jenjangApi.list(params),
    placeholderData: keepPreviousData,
  })
  return {
    jenjang: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useSaveJenjang(editing: Jenjang | null, { onSuccess, onError }: Callbacks<string>) {
  const queryClient = useQueryClient()
  const { fieldErrors, setFieldErrors, clearFieldError } = useFieldErrors<JenjangErrors>()

  const mutation = useMutation({
    mutationFn: async (input: Parameters<typeof jenjangApi.create>[0]) => {
      const { message } = editing ? await jenjangApi.update(editing, input) : await jenjangApi.create(input)
      return { message, value: input.jenjang.trim() }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.jenjang() })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: JenjangInput) => {
    const errors = validateJenjang(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate({
      jenjang: input.jenjang,
      defaultTarif: input.defaultTarif ? Number(input.defaultTarif) : null,
      defaultDurasi: input.defaultDurasi ? Number(input.defaultDurasi) : null,
      kelasMin: input.kelasMin ? Number(input.kelasMin) : null,
      kelasMax: input.kelasMax ? Number(input.kelasMax) : null,
    })
  }

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useDeleteJenjang({ onSuccess, onError }: Callbacks<Jenjang>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (jenjang: Jenjang) => {
      const { message } = await jenjangApi.remove(jenjang.id)
      return { message, value: jenjang }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.jenjang() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (jenjang: Jenjang) => mutation.mutate(jenjang), isPending: mutation.isPending }
}

export function useReorderJenjang(params: JenjangListParams, { onSuccess, onError }: Callbacks<Jenjang[]>) {
  const queryClient = useQueryClient()
  const key = jenjangPageKey(params)

  const mutation = useMutation({
    mutationFn: async (items: Jenjang[]) => {
      const all = await jenjangApi.listAll()
      const moved = new Set(items.map((item) => item.id))
      let next = 0
      const ids = all.map((item) => (moved.has(item.id) ? (items[next++]?.id ?? item.id) : item.id))
      const { message } = await jenjangApi.reorder(ids)
      return { message, value: items }
    },
    onMutate: async (items) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<JenjangList>(key)
      const slots = items.map((item) => item.urutan).sort((a, b) => a - b)
      queryClient.setQueryData<JenjangList>(key, (current) =>
        current
          ? { ...current, items: items.map((item, i) => ({ ...item, urutan: slots[i] ?? item.urutan })) }
          : current,
      )
      return { previous }
    },
    onError: (error, _items, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
      notifyError(onError, error)
    },
    onSuccess: ({ message, value }) => onSuccess(message, value),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bahanAjarKeys.jenjang() }),
  })

  return { reorder: (items: Jenjang[]) => mutation.mutate(items) }
}

export function useMapelList(status?: MapelStatus) {
  const { data, error, isPending } = useQuery({
    queryKey: [...bahanAjarKeys.mapel(), 'all', { status }],
    queryFn: () => mapelApi.listAll(status),
    placeholderData: keepPreviousData,
  })
  return { mapel: data ?? [], isPending, errorMessage: error ? toErrorMessage(error) : null }
}

export function useMapelPage(params: MapelListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: [...bahanAjarKeys.mapel(), 'page', params],
    queryFn: () => mapelApi.list(params),
    placeholderData: keepPreviousData,
  })
  return {
    mapel: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useSaveMapel(
  editing: Mapel | null,
  { onSuccess, onError, onInactive }: Callbacks<string> & { onInactive: (mapel: MapelRef) => void },
) {
  const queryClient = useQueryClient()
  const { fieldErrors, setFieldErrors, clearFieldError } = useFieldErrors<MapelErrors>()

  const mutation = useMutation({
    mutationFn: async (input: MapelInput) => {
      const { message } = editing ? await mapelApi.update(editing.id, input) : await mapelApi.create(input)
      return { message, value: input.nama.trim() }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.mapel() })
    },
    onError: (error) => {
      const inactive = editing ? null : toInactiveMapel(error)
      if (inactive) onInactive(inactive)
      else notifyError(onError, error)
    },
  })

  const submit = (input: MapelInput) => {
    const errors = validateMapel(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useDeleteMapel({
  onSuccess,
  onError,
}: Callbacks<{ mapel: Mapel; softDelete: boolean }>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (mapel: Mapel) => {
      const { message, data } = await mapelApi.remove(mapel.id)
      return { message, value: { mapel, softDelete: data.softDelete } }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.mapel() })
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.materi() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (mapel: Mapel) => mutation.mutate(mapel), isPending: mutation.isPending }
}

export function useActivateMapel({ onSuccess, onError }: Callbacks<MapelRef>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (mapel: MapelRef) => {
      const { message } = await mapelApi.activate(mapel.id)
      return { message, value: mapel }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.mapel() })
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.materi() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { activate: (mapel: MapelRef) => mutation.mutate(mapel), isPending: mutation.isPending }
}

export function useMateriList(filter: MateriFilter, enabled = true) {
  const { data, error, isPending } = useQuery({
    queryKey: [...bahanAjarKeys.materi(), filter],
    queryFn: () => materiApi.list(filter),
    placeholderData: keepPreviousData,
    enabled,
  })
  return {
    materi: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useSaveMateri(editing: Materi | null, { onSuccess, onError }: Callbacks<string>) {
  const queryClient = useQueryClient()
  const { fieldErrors, setFieldErrors, clearFieldError } = useFieldErrors<MateriErrors>()

  const mutation = useMutation({
    mutationFn: async (input: MateriInput) => {
      const { message } = editing
        ? await materiApi.update(editing, { topik: input.topik, deskripsi: input.deskripsi })
        : await materiApi.create({
            topik: input.topik,
            deskripsi: input.deskripsi,
            jenjangId: input.jenjangId ?? '',
            mapelId: input.mapelId,
          })
      return { message, value: input.topik.trim() }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.materi() })
      if (!editing) void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.mapel() })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: MateriInput) => {
    const errors = validateMateri(input)
    setFieldErrors(errors)
    if (hasErrors(errors) || (!editing && !input.jenjangId)) return
    mutation.mutate(input)
  }

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useDeleteMateri({ onSuccess, onError }: Callbacks<Materi>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (materi: Materi) => {
      const { message } = await materiApi.remove(materi.id)
      return { message, value: materi }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.materi() })
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.mapel() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (materi: Materi) => mutation.mutate(materi), isPending: mutation.isPending }
}

export function useReorderMateri(filter: MateriFilter, { onSuccess, onError }: Callbacks<Materi[]>) {
  const queryClient = useQueryClient()
  const key = [...bahanAjarKeys.materi(), filter]

  const mutation = useMutation({
    mutationFn: async (items: Materi[]) => {
      const first = items[0]
      if (!first) return { message: '', value: items }
      const { message } = await materiApi.reorder(
        first.mapelId,
        first.jenjangId,
        items.map((item) => item.id),
      )
      return { message, value: items }
    },
    onMutate: async (items) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<MateriList>(key)
      const slots = items.map((item) => item.urutan).sort((a, b) => a - b)
      queryClient.setQueryData<MateriList>(key, (current) =>
        current
          ? { ...current, items: items.map((item, i) => ({ ...item, urutan: slots[i] ?? item.urutan })) }
          : current,
      )
      return { previous }
    },
    onError: (error, _items, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
      notifyError(onError, error)
    },
    onSuccess: ({ message, value }) => onSuccess(message, value),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bahanAjarKeys.materi() }),
  })

  return { reorder: (items: Materi[]) => mutation.mutate(items) }
}

export function useCreateTutorMapel({ onSuccess, onError }: Callbacks<TutorMapelResult>) {
  const queryClient = useQueryClient()
  const { fieldErrors, setFieldErrors, clearFieldError } = useFieldErrors<TutorMapelErrors>()

  const mutation = useMutation({
    mutationFn: tutorApi.create,
    onSuccess: ({ message, data }) => {
      onSuccess(message, data)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.mapel() })
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.tutor() })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: TutorMapelInput) => {
    const errors = validateTutorMapel(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useRemoveTutorMapel({ onSuccess, onError }: Callbacks<TutorMapelRemoval>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (removal: TutorMapelRemoval) => {
      const { message } = await tutorApi.remove(removal.mapel.id, removal.tutor.id)
      return { message, value: removal }
    },
    onSuccess: ({ message, value }) => {
      onSuccess(message, value)
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.mapel() })
      void queryClient.invalidateQueries({ queryKey: bahanAjarKeys.tutor() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (removal: TutorMapelRemoval) => mutation.mutate(removal), isPending: mutation.isPending }
}

export function useTutorOptions(mapelId: string) {
  const { data, isLoading } = useQuery({
    queryKey: [...bahanAjarKeys.tutor(), 'options', mapelId],
    queryFn: () => tutorApi.list({ search: '', mapelId, status: 'aktif', page: 1, pageSize: 1 }),
    enabled: mapelId !== '',
  })

  return { tutor: mapelId ? (data?.items[0]?.tutor ?? []) : [], isLoading }
}

export function useTutorMapelList(tutorId: string, params: TutorMapelParams) {
  const { data, error, isPending } = useQuery({
    queryKey: [...bahanAjarKeys.tutor(), 'mapel', tutorId, params],
    queryFn: () => tutorApi.listMapel(tutorId, params),
    enabled: tutorId !== '',
    placeholderData: keepPreviousData,
  })
  return {
    mapel: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useTutorMapelAll(tutorId: string) {
  const { data, isPending } = useQuery({
    queryKey: [...bahanAjarKeys.tutor(), 'mapel', tutorId, 'all'],
    queryFn: () => tutorApi.listAllMapel(tutorId),
    enabled: tutorId !== '',
  })
  return { mapel: data ?? [], isPending }
}

export function useMapelTutorList(params: MapelTutorParams) {
  const { data, error, isPending } = useQuery({
    queryKey: [...bahanAjarKeys.tutor(), params],
    queryFn: () => tutorApi.list(params),
    placeholderData: keepPreviousData,
  })
  return {
    mapel: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}
