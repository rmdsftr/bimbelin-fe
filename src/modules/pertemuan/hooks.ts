import { useRef, useState, useSyncExternalStore } from 'react'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query'
import { useMuatUlangMateri, type Materi } from '@/modules/bahan-ajar'
import { isApiError, notifyError, toErrorMessage, type ApiResult } from '@/shared/api'
import { pertemuanApi } from './api'
import type {
  CreatedPertemuan,
  Dokumentasi,
  EditSiswaPertemuanInput,
  EditTutorPertemuanInput,
  FotoDokumentasi,
  IsiPenilaianInput,
  JadwalPertemuan,
  JadwalPertemuanInput,
  KehadiranInput,
  KomponenPenilaianInput,
  MateriBaruInput,
  PertemuanInput,
  PertemuanListParams,
  PertemuanMateri,
  PertemuanProgres,
  PertemuanSiswa,
  PertemuanStatus,
  PertemuanTutor,
  TutorHonorInput,
  TutorPertemuanInput,
  TutorPertemuanSiswa,
  PenilaianKomponen,
  PenilaianSiswa,
  PenilaianTutor,
  RiwayatPenilaianParams,
} from './types'
import {
  FOTO_WAJIB,
  hasErrors,
  validateEditSiswaPertemuan,
  validateEditTutorPertemuan,
  validateIsiPenilaian,
  validateJadwalPertemuan,
  validateKehadiran,
  validateKomponenPenilaian,
  validateMateriPertemuan,
  validatePertemuan,
  validateTambahSiswaPertemuan,
  validateTambahTutorPertemuan,
  validateTutorPertemuan,
  type EditSiswaPertemuanErrors,
  type EditTutorPertemuanErrors,
  type IsiPenilaianErrors,
  type JadwalPertemuanErrors,
  type KehadiranErrors,
  type KomponenPenilaianErrors,
  type MateriPertemuanErrors,
  type PertemuanErrors,
  type TambahSiswaPertemuanErrors,
  type TambahTutorPertemuanErrors,
  type TutorPertemuanErrors,
} from './validation'

export const pertemuanKeys = {
  all: ['pertemuan'] as const,
  lists: () => [...pertemuanKeys.all, 'list'] as const,
  list: (params: PertemuanListParams) => [...pertemuanKeys.lists(), params] as const,
  tutorList: (tutorId: string, params: PertemuanListParams) =>
    [...pertemuanKeys.lists(), 'tutor', tutorId, params] as const,
  detail: (id: string) => [...pertemuanKeys.all, 'detail', id] as const,
  tutorDetail: (id: string) => [...pertemuanKeys.all, 'tutor-detail', id] as const,
  penilaian: (id: string) => [...pertemuanKeys.all, 'penilaian', id] as const,
  riwayatPenilaian: (siswaId: string, params: RiwayatPenilaianParams) =>
    [...pertemuanKeys.all, 'riwayat-penilaian', siswaId, params] as const,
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

export function useTutorPertemuanDetail(id: string) {
  const { data, error, isPending } = useQuery({
    queryKey: pertemuanKeys.tutorDetail(id),
    queryFn: () => pertemuanApi.detailTutor(id),
  })

  return {
    pertemuan: data,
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
  onSuccess: (message: string, value: T) => void
  onError: (message: string) => void
}

export function useCreatePertemuan({ onSuccess, onError }: Callbacks<CreatedPertemuan>) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<PertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: pertemuanApi.create,
    onSuccess: ({ message, data }) => {
      onSuccess(message, data)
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

export function useCreateTutorPertemuan(
  { tutorId, isOwner }: { tutorId: string; isOwner: boolean },
  { onSuccess, onError }: Callbacks<CreatedPertemuan>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<TutorPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: (input: TutorPertemuanInput) =>
      isOwner
        ? pertemuanApi.create({ ...input, tutor: [{ tutorId, honor: '' }] })
        : pertemuanApi.createTutor(input),
    onSuccess: ({ message, data }) => {
      onSuccess(message, data)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: TutorPertemuanInput) => {
    const errors = validateTutorPertemuan(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof TutorPertemuanErrors) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

type DurasiJenjang = { jenjangId: string; jenjang: string; defaultDurasi: number | null }

export function useJadwalPertemuanInput(siswa: DurasiJenjang[]) {
  const [input, setInput] = useState<Omit<JadwalPertemuanInput, 'durasi'>>({
    tanggal: '',
    jamMulai: '',
    lokasi: '',
    catatan: '',
  })
  const [durasiInput, setDurasiInput] = useState<string | null>(null)

  const sejenjang = siswa.length > 0 && siswa.every((item) => item.jenjangId === siswa[0].jenjangId) ? siswa[0] : null
  const autoDurasi = sejenjang?.defaultDurasi ? String(sejenjang.defaultDurasi) : ''
  const autoFilled = durasiInput === null && autoDurasi !== ''

  const change = (field: keyof JadwalPertemuanInput, value: string) => {
    if (field === 'durasi') setDurasiInput(value)
    else setInput((prev) => ({ ...prev, [field]: value }))
  }

  return {
    jadwal: { ...input, durasi: durasiInput ?? autoDurasi },
    durasiHint: autoFilled ? `Terisi otomatis dari durasi default jenjang ${sejenjang?.jenjang ?? ''}` : undefined,
    change,
    resetDurasi: () => setDurasiInput(null),
  }
}

const detailKeys = (pertemuanId: string) => [pertemuanKeys.detail(pertemuanId), pertemuanKeys.tutorDetail(pertemuanId)]

const invalidateDetail = (queryClient: QueryClient, pertemuanId: string) =>
  detailKeys(pertemuanId).forEach((key) => void queryClient.invalidateQueries({ queryKey: key }))

const setDetailMateri = (queryClient: QueryClient, pertemuanId: string, materi: PertemuanMateri[]) =>
  detailKeys(pertemuanId).forEach((key) =>
    queryClient.setQueryData<{ materi: PertemuanMateri[] }>(key, (current) =>
      current ? { ...current, materi } : current,
    ),
  )

const setDetailJadwal = (queryClient: QueryClient, pertemuanId: string, jadwal: JadwalPertemuan) =>
  detailKeys(pertemuanId).forEach((key) =>
    queryClient.setQueryData<JadwalPertemuan>(key, (current) => (current ? { ...current, ...jadwal } : current)),
  )

const pertahankanUrl = (lama: Dokumentasi[], baru: Dokumentasi[]) => {
  const urlLama = new Map(lama.map((item) => [item.id, item.url]))
  return baru.map((item) => ({ ...item, url: urlLama.get(item.id) ?? item.url }))
}

const setDetailDokumentasi = (queryClient: QueryClient, pertemuanId: string, dokumentasi: Dokumentasi[]) =>
  detailKeys(pertemuanId).forEach((key) =>
    queryClient.setQueryData<{ dokumentasi: Dokumentasi[]; progres: PertemuanProgres }>(key, (current) =>
      current
        ? {
            ...current,
            dokumentasi: pertahankanUrl(current.dokumentasi, dokumentasi),
            progres: { ...current.progres, dokumentasi: dokumentasi.length },
          }
        : current,
    ),
  )

const getIdDokumentasi = (queryClient: QueryClient, pertemuanId: string) =>
  new Set(
    detailKeys(pertemuanId).flatMap((key) =>
      (queryClient.getQueryData<{ dokumentasi: Dokumentasi[] }>(key)?.dokumentasi ?? []).map((item) => item.id),
    ),
  )

const tunggu = (detik: number) => new Promise((resolve) => setTimeout(resolve, detik * 1000))

const isTanpaRespons = (error: unknown) => !isApiError(error) || error.httpStatus === 0

const bisaDiulang = (error: unknown) =>
  isTanpaRespons(error) || (isApiError(error) && (error.httpStatus === 429 || error.httpStatus >= 500))

type SimpanDokumentasiCallbacks = {
  onTersimpan: (fotoId: number) => void
  onDitolak: (fotoId: number, message: string) => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function useSimpanDokumentasi(
  pertemuanId: string,
  tutorId: string | null,
  { onTersimpan, onDitolak, onSuccess, onError }: SimpanDokumentasiCallbacks,
) {
  const queryClient = useQueryClient()
  const [progres, setProgres] = useState({ ke: 0, total: 0 })
  const belumPasti = useRef(new Map<number, { ids: Set<string>; keterangan: string }>())

  const cekTersimpan = async (fotoId: number) => {
    const sebelum = belumPasti.current.get(fotoId)
    if (!sebelum) return false
    const { dokumentasi } = await pertemuanApi.detailTutor(pertemuanId)
    setDetailDokumentasi(queryClient, pertemuanId, dokumentasi)
    return dokumentasi.some(
      (item) =>
        !sebelum.ids.has(item.id) && item.pengunggahId === tutorId && item.keterangan.trim() === sebelum.keterangan,
    )
  }

  const kirim = async (foto: FotoDokumentasi) => {
    if (await cekTersimpan(foto.id)) return ''
    for (;;) {
      const sebelum = { ids: getIdDokumentasi(queryClient, pertemuanId), keterangan: foto.keterangan.trim() }
      try {
        const { data, message } = await pertemuanApi.uploadDokumentasi(pertemuanId, foto)
        setDetailDokumentasi(queryClient, pertemuanId, data)
        return message
      } catch (error) {
        if (isTanpaRespons(error)) {
          belumPasti.current.set(foto.id, sebelum)
          if (await cekTersimpan(foto.id)) return ''
          throw error
        }
        if (!isApiError(error) || error.httpStatus !== 429 || error.retryAfter === undefined) throw error
        onError(error.message)
        await tunggu(error.retryAfter)
      }
    }
  }

  const mutation = useMutation({
    mutationFn: async (antrean: FotoDokumentasi[]) => {
      let message = ''
      let adaDitolak = false
      for (const [index, foto] of antrean.entries()) {
        setProgres({ ke: index + 1, total: antrean.length })
        try {
          message = (await kirim(foto)) || message
          onTersimpan(foto.id)
        } catch (error) {
          if (!isApiError(error) || error.httpStatus !== 400) throw error
          adaDitolak = true
          onDitolak(foto.id, error.message)
        }
      }
      return { message, adaDitolak }
    },
    onSuccess: ({ message, adaDitolak }) => {
      if (!adaDitolak) onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (foto: FotoDokumentasi[]) => {
    const antrean = foto.filter((item) => !item.ditolak)
    if (antrean.length === 0) {
      onError(FOTO_WAJIB)
      return
    }
    setProgres({ ke: 1, total: antrean.length })
    mutation.mutate(antrean)
  }

  return {
    submit,
    progres,
    isPending: mutation.isPending,
    bisaCobaLagi: mutation.isError && bisaDiulang(mutation.error),
  }
}

export function useHapusDokumentasi(pertemuanId: string, { onSuccess, onError }: Callbacks<void>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (dokumentasiId: string) => pertemuanApi.removeDokumentasi(pertemuanId, dokumentasiId),
    onSuccess: ({ message, data }) => {
      setDetailDokumentasi(queryClient, pertemuanId, data)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (dokumentasiId: string) => mutation.mutate(dokumentasiId), isPending: mutation.isPending }
}

const changed = (next: string, current: string) => (next === current ? undefined : next)

const toJadwalChanges = (awal: JadwalPertemuanInput, input: JadwalPertemuanInput): Partial<JadwalPertemuanInput> => ({
  tanggal: changed(input.tanggal, awal.tanggal),
  jamMulai: changed(input.jamMulai, awal.jamMulai),
  durasi: changed(input.durasi, awal.durasi),
  lokasi: changed(input.lokasi.trim(), awal.lokasi),
  catatan: changed(input.catatan.trim(), awal.catatan),
})

export function useEditPertemuan(
  pertemuan: JadwalPertemuan,
  { onSuccess, onError, onUnchanged }: Callbacks<void> & { onUnchanged: () => void },
) {
  const queryClient = useQueryClient()
  const [awal] = useState<JadwalPertemuanInput>({
    tanggal: pertemuan.tanggal,
    jamMulai: pertemuan.jamMulai,
    durasi: String(pertemuan.durasi),
    lokasi: pertemuan.lokasi,
    catatan: pertemuan.catatan,
  })
  const [jadwal, setJadwal] = useState(awal)
  const [fieldErrors, setFieldErrors] = useState<JadwalPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: (changes: Partial<JadwalPertemuanInput>) => pertemuanApi.update(pertemuan.id, changes),
    onSuccess: ({ message, data }) => {
      setDetailJadwal(queryClient, pertemuan.id, data)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const change = (field: keyof JadwalPertemuanInput, value: string) => {
    setJadwal((prev) => ({ ...prev, [field]: value }))
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
  }

  const submit = () => {
    const errors = validateJadwalPertemuan(jadwal)
    setFieldErrors(errors)
    if (hasErrors(errors)) return

    const changes = toJadwalChanges(awal, jadwal)
    if (Object.values(changes).every((value) => value === undefined)) {
      onUnchanged()
      return
    }
    mutation.mutate(changes)
  }

  return { jadwal, change, submit, fieldErrors, isPending: mutation.isPending }
}

export function useUbahStatusPertemuan(
  pertemuanId: string,
  status: Exclude<PertemuanStatus, 'terjadwal'>,
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => pertemuanApi.updateStatus(pertemuanId, status),
    onSuccess: ({ message }) => {
      invalidateDetail(queryClient, pertemuanId)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.penilaian(pertemuanId) })
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { submit: () => mutation.mutate(), isPending: mutation.isPending }
}

export function useHapusPertemuan(pertemuanId: string, { onSuccess, onError }: Callbacks<void>) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => pertemuanApi.remove(pertemuanId),
    onSuccess: ({ message }) => {
      detailKeys(pertemuanId).forEach((key) => queryClient.removeQueries({ queryKey: key }))
      queryClient.removeQueries({ queryKey: pertemuanKeys.penilaian(pertemuanId) })
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { hapus: () => mutation.mutate(), isPending: mutation.isPending }
}

export function useMuatUlangDetail(pertemuanId: string) {
  const queryClient = useQueryClient()
  return () => invalidateDetail(queryClient, pertemuanId)
}

export function useReorderMateriPertemuan(pertemuanId: string, { onSuccess, onError }: Callbacks<void>) {
  const queryClient = useQueryClient()
  const keys = detailKeys(pertemuanId)

  const mutation = useMutation({
    mutationFn: (items: PertemuanMateri[]) =>
      pertemuanApi.updateMateri(
        pertemuanId,
        items.map((item) => item.id),
      ),
    onMutate: async (items) => {
      await Promise.all(keys.map((key) => queryClient.cancelQueries({ queryKey: key })))
      const previous = keys.map((key) => [key, queryClient.getQueryData(key)] as const)
      setDetailMateri(queryClient, pertemuanId, items)
      return { previous }
    },
    onError: (error, _items, context) => {
      context?.previous.forEach(([key, data]) => {
        if (data) queryClient.setQueryData(key, data)
      })
      notifyError(onError, error)
    },
    onSuccess: ({ message, data }) => {
      setDetailMateri(queryClient, pertemuanId, data)
      onSuccess(message)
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
      result: await pertemuanApi.updateMateri(
        pertemuanId,
        materi.filter((item) => item.id !== target.id).map((item) => item.id),
      ),
    }),
    onSuccess: ({ target, result }) => {
      setDetailMateri(queryClient, pertemuanId, result.data)
      invalidateDetail(queryClient, pertemuanId)
      onSuccess(result.message, target)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (target: PertemuanMateri) => mutation.mutate(target), isPending: mutation.isPending }
}

function useTambahSiswa<T>(
  tambah: (siswaIds: string[]) => Promise<ApiResult<T>>,
  detailKey: QueryKey,
  existingCount: number,
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<TambahSiswaPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: tambah,
    onSuccess: ({ message, data }) => {
      onSuccess(message)
      queryClient.setQueryData(detailKey, data)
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

export function useTambahSiswaPertemuan(pertemuanId: string, existingCount: number, callbacks: Callbacks<void>) {
  return useTambahSiswa(
    (siswaIds) => pertemuanApi.addSiswa(pertemuanId, siswaIds),
    pertemuanKeys.detail(pertemuanId),
    existingCount,
    callbacks,
  )
}

export function useTutorTambahSiswaPertemuan(pertemuanId: string, existingCount: number, callbacks: Callbacks<void>) {
  return useTambahSiswa(
    (siswaIds) => pertemuanApi.addSiswaTutor(pertemuanId, siswaIds),
    pertemuanKeys.tutorDetail(pertemuanId),
    existingCount,
    callbacks,
  )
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
    onSuccess: ({ message, data }) => {
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), data)
      onSuccess(message)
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
    onSuccess: ({ message, data }) => {
      onSuccess(message)
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), data)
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
    onSuccess: ({ message, data }) => {
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), data)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: EditTutorPertemuanInput) => {
    const errors = validateEditTutorPertemuan(input, tutor.totalHonor ?? 0, otherTotalHonor, totalPertemuan)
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
      result: await pertemuanApi.removeTutor(pertemuanId, target.tutorId),
    }),
    onSuccess: ({ target, result }) => {
      queryClient.setQueryData(pertemuanKeys.detail(pertemuanId), result.data)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(result.message, target)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (target: PertemuanTutor) => mutation.mutate(target), isPending: mutation.isPending }
}

function useHapusSiswa<S extends TutorPertemuanSiswa, T>(
  hapus: (siswaId: string) => Promise<ApiResult<T>>,
  detailKey: QueryKey,
  { onSuccess, onError }: Callbacks<S>,
) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (target: S) => ({ target, result: await hapus(target.siswaId) }),
    onSuccess: ({ target, result }) => {
      queryClient.setQueryData(detailKey, result.data)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(result.message, target)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: (target: S) => mutation.mutate(target), isPending: mutation.isPending }
}

export function useHapusSiswaPertemuan(pertemuanId: string, callbacks: Callbacks<PertemuanSiswa>) {
  return useHapusSiswa(
    (siswaId) => pertemuanApi.removeSiswa(pertemuanId, siswaId),
    pertemuanKeys.detail(pertemuanId),
    callbacks,
  )
}

export function useTutorHapusSiswaPertemuan(pertemuanId: string, callbacks: Callbacks<TutorPertemuanSiswa>) {
  return useHapusSiswa(
    (siswaId) => pertemuanApi.removeSiswaTutor(pertemuanId, siswaId),
    pertemuanKeys.tutorDetail(pertemuanId),
    callbacks,
  )
}

type TambahMateriInput = { pilihan: string[]; baru: MateriBaruInput | null }

export function useTambahMateriPertemuan(
  pertemuanId: string,
  existingIds: string[],
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const muatUlangMateri = useMuatUlangMateri()
  const [fieldErrors, setFieldErrors] = useState<MateriPertemuanErrors>({})

  const mutation = useMutation({
    mutationFn: ({ pilihan, baru }: TambahMateriInput) =>
      pertemuanApi.updateMateri(pertemuanId, [...existingIds, ...pilihan], baru),
    onSuccess: ({ message, data }, { baru }) => {
      onSuccess(message)
      setDetailMateri(queryClient, pertemuanId, data)
      invalidateDetail(queryClient, pertemuanId)
      if (baru) muatUlangMateri()
    },
    onError: (error, { baru }) => {
      notifyError(onError, error)
      if (baru) muatUlangMateri()
    },
  })

  const submit = (input: TambahMateriInput, bahanAjar: Materi[]) => {
    const errors = validateMateriPertemuan(input, existingIds.length, bahanAjar)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof MateriPertemuanErrors) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useRiwayatPenilaianSiswa(siswaId: string, params: RiwayatPenilaianParams) {
  const { data, error, isPending } = useQuery({
    queryKey: pertemuanKeys.riwayatPenilaian(siswaId, params),
    queryFn: () => pertemuanApi.riwayatPenilaianSiswa(siswaId, params),
    placeholderData: keepPreviousData,
  })

  return {
    riwayat: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useAmbilIdRiwayatPenilaian(siswaId: string, { onError }: { onError: (message: string) => void }) {
  const queryClient = useQueryClient()

  return async (params: Omit<RiwayatPenilaianParams, 'page'>) => {
    const ids: string[] = []
    try {
      for (let page = 1; ; page++) {
        const pageParams = { ...params, page }
        const list = await queryClient.fetchQuery({
          queryKey: pertemuanKeys.riwayatPenilaian(siswaId, pageParams),
          queryFn: () => pertemuanApi.riwayatPenilaianSiswa(siswaId, pageParams),
        })
        ids.push(...list.items.filter((item) => !item.sudahDilaporkan).map((item) => item.pertemuanSiswaId))
        if (list.items.length === 0 || page * params.pageSize >= list.total) return ids
      }
    } catch (error) {
      notifyError(onError, error)
      return null
    }
  }
}

export function usePenilaianPertemuan(pertemuanId: string) {
  const { data, error, isPending } = useQuery({
    queryKey: pertemuanKeys.penilaian(pertemuanId),
    queryFn: () => pertemuanApi.penilaian(pertemuanId),
  })

  return {
    siswa: data ?? [],
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useSimpanKehadiran(pertemuanId: string, { onSuccess, onError }: Callbacks<void>) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<KehadiranErrors>({})

  const mutation = useMutation({
    mutationFn: (kehadiran: KehadiranInput[]) => pertemuanApi.updateKehadiran(pertemuanId, kehadiran),
    onSuccess: ({ message, data }) => {
      queryClient.setQueryData(pertemuanKeys.penilaian(pertemuanId), data)
      invalidateDetail(queryClient, pertemuanId)
      void queryClient.invalidateQueries({ queryKey: pertemuanKeys.lists() })
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (kehadiran: KehadiranInput[]) => {
    const errors = validateKehadiran(kehadiran)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(kehadiran)
  }

  const clearFieldError = (siswaId: string) =>
    setFieldErrors((prev) => (prev[siswaId] ? { ...prev, [siswaId]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

const CEK_MULAI_MS = 1000

export function useSudahMulai(tanggal: string, jamMulai: string) {
  const mulai = Date.parse(`${tanggal}T${jamMulai}:00+07:00`)
  return useSyncExternalStore(
    (onChange) => {
      const timer = setInterval(onChange, CEK_MULAI_MS)
      return () => clearInterval(timer)
    },
    () => Date.now() >= mulai,
  )
}

const setPenilaian = (
  queryClient: QueryClient,
  pertemuanId: string,
  penilaianId: string,
  update: (penilaian: PenilaianTutor) => PenilaianTutor,
) =>
  queryClient.setQueryData<PenilaianSiswa[]>(pertemuanKeys.penilaian(pertemuanId), (current) =>
    current?.map((siswa) => ({
      ...siswa,
      penilaian: siswa.penilaian.map((penilaian) => (penilaian.id === penilaianId ? update(penilaian) : penilaian)),
    })),
  )

export function useBuatKomponenPenilaian(
  pertemuanId: string,
  pertemuanSiswaId: string,
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<KomponenPenilaianErrors>({})

  const mutation = useMutation({
    mutationFn: (input: KomponenPenilaianInput) => pertemuanApi.createPenilaian(pertemuanSiswaId, input),
    onSuccess: async ({ message, data }) => {
      const exists = queryClient
        .getQueryData<PenilaianSiswa[]>(pertemuanKeys.penilaian(pertemuanId))
        ?.some((siswa) => siswa.penilaian.some((penilaian) => penilaian.id === data.id))
      if (exists) setPenilaian(queryClient, pertemuanId, data.id, (penilaian) => ({ ...penilaian, ...data }))
      else await queryClient.invalidateQueries({ queryKey: pertemuanKeys.penilaian(pertemuanId) })
      invalidateDetail(queryClient, pertemuanId)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: KomponenPenilaianInput) => {
    const errors = validateKomponenPenilaian(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof KomponenPenilaianErrors) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useIsiPenilaian(
  pertemuanId: string,
  penilaianId: string | null,
  { onSuccess, onError }: Callbacks<PenilaianTutor | undefined>,
) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<IsiPenilaianErrors>({ nilai: {} })

  const mutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: IsiPenilaianInput }) => pertemuanApi.updatePenilaianSiswa(id, input),
    onSuccess: async ({ message, data }, { id }) => {
      const updated = data.penilaian.find((penilaian) => penilaian.id === id)
      if (updated) setPenilaian(queryClient, pertemuanId, id, () => updated)
      else await queryClient.invalidateQueries({ queryKey: pertemuanKeys.penilaian(pertemuanId) })
      invalidateDetail(queryClient, pertemuanId)
      onSuccess(message, updated)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: IsiPenilaianInput) => {
    const errors = validateIsiPenilaian(input)
    setFieldErrors(errors)
    if (hasErrors(errors.nilai) || penilaianId === null) return
    mutation.mutate({ id: penilaianId, input })
  }

  const clearFieldError = (komponenId: string) =>
    setFieldErrors((prev) => (prev.nilai[komponenId] ? { nilai: { ...prev.nilai, [komponenId]: undefined } } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useReorderKomponenPenilaian(
  pertemuanId: string,
  { onSuccess, onError }: Callbacks<void>,
) {
  const queryClient = useQueryClient()
  const key = pertemuanKeys.penilaian(pertemuanId)

  const mutation = useMutation({
    mutationFn: ({ penilaianId, komponen }: { penilaianId: string; komponen: PenilaianKomponen[] }) =>
      pertemuanApi.updateKomponenPenilaian(
        penilaianId,
        komponen.map((item) => item.id),
      ),
    onMutate: async ({ penilaianId, komponen }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<PenilaianSiswa[]>(key)
      setPenilaian(queryClient, pertemuanId, penilaianId, (penilaian) => ({
        ...penilaian,
        komponen: komponen.map((item, index) => ({ ...item, urutan: index + 1 })),
      }))
      return { previous }
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
      notifyError(onError, error)
    },
    onSuccess: ({ message, data }) => {
      setPenilaian(queryClient, pertemuanId, data.id, () => data)
      onSuccess(message)
    },
  })

  return {
    reorder: (penilaianId: string, komponen: PenilaianKomponen[]) => mutation.mutate({ penilaianId, komponen }),
  }
}

export function useHapusKomponenPenilaian(
  pertemuanId: string,
  { onSuccess, onError }: Callbacks<PenilaianKomponen>,
) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async ({ penilaian, target }: { penilaian: PenilaianTutor; target: PenilaianKomponen }) => ({
      target,
      result: await pertemuanApi.updateKomponenPenilaian(
        penilaian.id,
        penilaian.komponen.filter((item) => item.id !== target.id).map((item) => item.id),
      ),
    }),
    onSuccess: ({ target, result }) => {
      setPenilaian(queryClient, pertemuanId, result.data.id, () => result.data)
      invalidateDetail(queryClient, pertemuanId)
      onSuccess(result.message, target)
    },
    onError: (error) => notifyError(onError, error),
  })

  return {
    remove: (penilaian: PenilaianTutor, target: PenilaianKomponen) => mutation.mutate({ penilaian, target }),
    isPending: mutation.isPending,
  }
}
