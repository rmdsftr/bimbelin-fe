import { useQuery } from '@tanstack/react-query'
import { toErrorMessage } from '@/shared/api'
import { dashboardApi } from './api'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  ringkasan: () => [...dashboardKeys.all, 'ringkasan'] as const,
  jadwal: () => [...dashboardKeys.all, 'jadwal'] as const,
  tindakLanjut: () => [...dashboardKeys.all, 'tindak-lanjut'] as const,
  keuangan: () => [...dashboardKeys.all, 'keuangan'] as const,
  grafik: () => [...dashboardKeys.all, 'grafik'] as const,
  ringkasanTutor: () => [...dashboardKeys.all, 'tutor', 'ringkasan'] as const,
  jadwalTutor: () => [...dashboardKeys.all, 'tutor', 'jadwal'] as const,
  tindakLanjutTutor: () => [...dashboardKeys.all, 'tutor', 'tindak-lanjut'] as const,
  honorTutor: () => [...dashboardKeys.all, 'tutor', 'honor'] as const,
}

export function useRingkasan() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.ringkasan(),
    queryFn: dashboardApi.ringkasan,
  })

  return { ringkasan: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useJadwal() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.jadwal(),
    queryFn: dashboardApi.jadwal,
  })

  return { jadwal: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useTindakLanjut() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.tindakLanjut(),
    queryFn: dashboardApi.tindakLanjut,
  })

  return { tindakLanjut: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useKeuangan() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.keuangan(),
    queryFn: dashboardApi.keuangan,
  })

  return { keuangan: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useGrafik() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.grafik(),
    queryFn: dashboardApi.grafik,
  })

  return { grafik: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useRingkasanTutor() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.ringkasanTutor(),
    queryFn: dashboardApi.ringkasanTutor,
  })

  return { ringkasan: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useJadwalTutor() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.jadwalTutor(),
    queryFn: dashboardApi.jadwalTutor,
  })

  return { jadwal: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useTindakLanjutTutor() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.tindakLanjutTutor(),
    queryFn: dashboardApi.tindakLanjutTutor,
  })

  return { tindakLanjut: data, errorMessage: error ? toErrorMessage(error) : null }
}

export function useHonorTutor() {
  const { data, error } = useQuery({
    queryKey: dashboardKeys.honorTutor(),
    queryFn: dashboardApi.honorTutor,
  })

  return { honor: data, errorMessage: error ? toErrorMessage(error) : null }
}
