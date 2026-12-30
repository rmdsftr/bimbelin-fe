import { api } from '@/shared/api'
import type { LogAktivitasListResponse, LogAktivitasResponse } from './dto'
import type { LogAktivitas, LogAktivitasList, LogAktivitasParams } from './types'

const toLogAktivitas = (dto: LogAktivitasResponse): LogAktivitas => ({
  id: dto.id,
  nama: dto.user?.nama ?? null,
  aktivitas: dto.aktivitas,
  waktu: dto.created_at,
})

const toQuery = ({ search, tanggalDari, tanggalSampai, page, pageSize }: LogAktivitasParams) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (keyword) query.set('search', keyword)
  if (tanggalDari) query.set('tanggal_dari', tanggalDari)
  if (tanggalSampai) query.set('tanggal_sampai', tanggalSampai)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

export const logAktivitasApi = {
  list: async (params: LogAktivitasParams): Promise<LogAktivitasList> => {
    const { items, total } = await api.get<LogAktivitasListResponse>(`/log-aktivitas?${toQuery(params)}`)
    return { items: items.map(toLogAktivitas), total }
  },
}
