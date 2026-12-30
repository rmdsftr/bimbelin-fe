export type LogAktivitas = {
  id: string
  nama: string | null
  aktivitas: string
  waktu: string
}

export type LogAktivitasList = {
  items: LogAktivitas[]
  total: number
}

export type LogAktivitasParams = {
  search: string
  tanggalDari?: string
  tanggalSampai?: string
  page: number
  pageSize: number
}
