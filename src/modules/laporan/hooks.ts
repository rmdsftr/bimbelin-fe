import { useEffect, useRef, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notifyError, toErrorMessage } from '@/shared/api'
import { saveFile } from '@/shared/lib/saveFile'
import { laporanApi } from './api'
import type {
  BuatLaporanInput,
  Laporan,
  LaporanInput,
  LaporanListParams,
  NarasiStatus,
  NilaiPertemuan,
  UbahLaporanInput,
} from './types'
import { hasErrors, validateNarasi, validateUbahLaporan, type NarasiErrors, type UbahLaporanErrors } from './validation'

export const laporanKeys = {
  all: ['laporan'] as const,
  siswa: (siswaId: string, params: LaporanListParams) => [...laporanKeys.all, 'siswa', siswaId, params] as const,
}

export function useLaporanSiswa(siswaId: string, params: LaporanListParams) {
  const { data, error, isPending } = useQuery({
    queryKey: laporanKeys.siswa(siswaId, params),
    queryFn: () => laporanApi.listSiswa(siswaId, params),
    placeholderData: keepPreviousData,
  })

  return {
    laporan: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

type Callbacks = {
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function useGenerateNarasi({ onError }: Pick<Callbacks, 'onError'>) {
  const [nilai, setNilai] = useState<NilaiPertemuan[] | null>(null)
  const [narasi, setNarasi] = useState('')
  const [status, setStatus] = useState<NarasiStatus>('idle')
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  const generate = async (input: LaporanInput) => {
    controller.current?.abort()
    const current = new AbortController()
    controller.current = current
    setNilai(null)
    setNarasi('')
    setStatus('streaming')
    try {
      await laporanApi.streamNarasi(
        input,
        {
          onNilai: setNilai,
          onTeks: (teks) => setNarasi((prev) => prev + teks),
          onSelesai: (teks) => {
            setNarasi(teks)
            setStatus('selesai')
          },
        },
        current.signal,
      )
    } catch (error) {
      if (current.signal.aborted) return
      setStatus('gagal')
      notifyError(onError, error)
    }
  }

  const cancel = () => {
    controller.current?.abort()
    setStatus('idle')
  }

  return { nilai, narasi, setNarasi, status, generate, cancel }
}

type BuatLaporanCallbacks = Pick<Callbacks, 'onError'> & {
  onSuccess: (message: string, laporanId: string) => void
}

export function useBuatLaporan({ onSuccess, onError }: BuatLaporanCallbacks) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<NarasiErrors>({})

  const mutation = useMutation({
    mutationFn: laporanApi.create,
    onSuccess: ({ data, message }) => {
      void queryClient.invalidateQueries({ queryKey: laporanKeys.all })
      onSuccess(message, data.id)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: BuatLaporanInput) => {
    const errors = validateNarasi(input.narasi)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof NarasiErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useUbahLaporan(laporan: Laporan, { onSuccess, onError }: Callbacks) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<UbahLaporanErrors>({})

  const mutation = useMutation({
    mutationFn: (input: UbahLaporanInput) => laporanApi.update(laporan, input),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: laporanKeys.all })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: UbahLaporanInput) => {
    const errors = validateUbahLaporan(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof UbahLaporanErrors) =>
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useHapusLaporan(id: string, { onSuccess, onError }: Callbacks) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => laporanApi.remove(id),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: laporanKeys.all })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })
  return { hapus: () => mutation.mutate(), isPending: mutation.isPending }
}

export function useDownloadLaporan(id: string, { onError }: Pick<Callbacks, 'onError'>) {
  const mutation = useMutation({
    mutationFn: () => laporanApi.downloadPdf(id),
    onSuccess: ({ blob, filename }) => saveFile(blob, filename ?? 'laporan.pdf'),
    onError: (error) => notifyError(onError, error),
  })
  return { download: () => mutation.mutate(), isPending: mutation.isPending }
}

export function useFinalkanLaporan(id: string, { onSuccess, onError }: Callbacks) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => laporanApi.finalkan(id),
    onSuccess: ({ message }) => {
      void queryClient.invalidateQueries({ queryKey: laporanKeys.all })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })
  return { finalkan: () => mutation.mutate(), isPending: mutation.isPending }
}
