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
  MateriTujuan,
  MapelTutorParams,
  TutorMapelInput,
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
  onSuccess: (value: T) => void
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
      if (editing) await jenjangApi.update(editing, input)
      else await jenjangApi.create(input)
      return input.jenjang.trim()
    },
    onSuccess: (jenjang) => {
      onSuccess(jenjang)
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
      await jenjangApi.remove(jenjang.id)
      return jenjang
    },
    onSuccess: (jenjang) => {
      onSuccess(jenjang)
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
      await jenjangApi.reorder(ids)
      return items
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
    onSuccess: (items) => onSuccess(items),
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
      if (editing) await mapelApi.update(editing.id, input)
      else await mapelApi.create(input)
      return input.nama.trim()
    },
    onSuccess: (mapel) => {
      onSuccess(mapel)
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
      const { softDelete } = await mapelApi.remove(mapel.id)
      return { mapel, softDelete }
    },
    onSuccess: (result) => {
      onSuccess(result)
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
      await mapelApi.activate(mapel.id)
      return mapel
    },
    onSuccess: (mapel) => {
      onSuccess(mapel)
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
      const tujuan = input.tujuan
        .map((item) => ({ ...item, deskripsi: item.deskripsi.trim() }))
        .filter((item) => item.deskripsi)
      if (editing) {
        await materiApi.update(editing, { topik: input.topik, deskripsi: input.deskripsi, tujuan })
      } else {
        await materiApi.create({
          topik: input.topik,
          deskripsi: input.deskripsi,
          tujuan: tujuan.map((item) => item.deskripsi),
          jenjangId: input.jenjangId ?? '',
          mapelId: input.mapelId,
        })
      }
      return input.topik.trim()
    },
    onSuccess: (topik) => {
      onSuccess(topik)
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
      await materiApi.remove(materi.id)
      return materi
    },
    onSuccess: (materi) => {
      onSuccess(materi)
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
      if (!first) return items
      await materiApi.reorder(
        first.mapelId,
        first.jenjangId,
        items.map((item) => item.id),
      )
      return items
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
    onSuccess: (items) => onSuccess(items),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bahanAjarKeys.materi() }),
  })

  return { reorder: (items: Materi[]) => mutation.mutate(items) }
}

export function useReorderTujuan(filter: MateriFilter, { onSuccess, onError }: Callbacks<Materi>) {
  const queryClient = useQueryClient()
  const key = [...bahanAjarKeys.materi(), filter]

  const mutation = useMutation({
    mutationFn: async ({ materi, tujuan }: { materi: Materi; tujuan: MateriTujuan[] }) => {
      await materiApi.reorderTujuan(
        materi.id,
        tujuan.map((item) => item.id),
      )
      return materi
    },
    onMutate: async ({ materi, tujuan }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<MateriList>(key)
      queryClient.setQueryData<MateriList>(key, (current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) => (item.id === materi.id ? { ...item, tujuan } : item)),
            }
          : current,
      )
      return { previous }
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
      notifyError(onError, error)
    },
    onSuccess: (materi) => onSuccess(materi),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bahanAjarKeys.materi() }),
  })

  return {
    reorderTujuan: (materi: Materi, tujuan: MateriTujuan[]) => mutation.mutate({ materi, tujuan }),
  }
}

export function useCreateTutorMapel({ onSuccess, onError }: Callbacks<TutorMapelResult>) {
  const queryClient = useQueryClient()
  const { fieldErrors, setFieldErrors, clearFieldError } = useFieldErrors<TutorMapelErrors>()

  const mutation = useMutation({
    mutationFn: tutorApi.create,
    onSuccess: (result) => {
      onSuccess(result)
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
      await tutorApi.remove(removal.mapel.id, removal.tutor.id)
      return removal
    },
    onSuccess: (removal) => {
      onSuccess(removal)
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
