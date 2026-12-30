export type LogAktivitasResponse = {
  id: string
  user: {
    user_id: string
    nama: string
  } | null
  aktivitas: string
  created_at: string
}

export type LogAktivitasListResponse = {
  items: LogAktivitasResponse[]
  total: number
  page: number
  page_size: number
}
