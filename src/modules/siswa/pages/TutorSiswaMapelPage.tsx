import { useState } from 'react'
import { useTutorMapelAll } from '@/modules/bahan-ajar'
import { useSession } from '@/modules/users'
import { Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { Alert } from '@/shared/ui'
import { TutorSiswaFilters } from '../components/TutorSiswaFilters'
import { TutorSiswaSummary } from '../components/TutorSiswaSummary'
import { TutorSiswaTable } from '../components/TutorSiswaTable'
import { useTutorSiswa } from '../hooks'
import type { JenjangFilter } from '../labels'
import styles from './DataSiswaPage.module.css'

const PAGE_SIZE = 10

export function TutorSiswaMapelPage() {
  const { user } = useSession()
  const tutorId = user?.id ?? ''
  const [search, setSearch] = useState('')
  const [jenjang, setJenjang] = useState<JenjangFilter>('semua')
  const [mapelId, setMapelId] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  const { mapel, isPending: isMapelPending, errorMessage: mapelError } = useTutorMapelAll(tutorId)
  const { siswa: semuaSiswa, isPending: isSemuaPending, errorMessage: semuaError } = useTutorSiswa(tutorId, { search: '' })
  const { siswa, isPending, errorMessage: siswaError } = useTutorSiswa(tutorId, {
    search: debouncedSearch,
    jenjang: jenjang === 'semua' ? undefined : jenjang,
    mapelId: mapelId || undefined,
  })
  const isSummaryPending = isMapelPending || isSemuaPending
  const errorMessage = mapelError ?? semuaError ?? siswaError
  const filtered = Boolean(search.trim() || debouncedSearch || mapelId) || jenjang !== 'semua'

  const namaMapel = new Map(mapel.map((item) => [item.id, item.nama]))
  semuaSiswa.forEach((item) =>
    item.mapel.forEach(({ id, nama }) => {
      if (!namaMapel.has(id)) namaMapel.set(id, nama)
    }),
  )
  const mapelDiajar = [...namaMapel]
    .map(([id, nama]) => ({
      id,
      nama,
      totalSiswa: semuaSiswa.filter((item) => item.mapel.some((diajar) => diajar.id === id)).length,
    }))
    .sort((a, b) => b.totalSiswa - a.totalSiswa)

  const halaman = Math.min(page, Math.max(1, Math.ceil(siswa.length / PAGE_SIZE)))

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Siswa &amp; Mapel</h1>
        <p className={styles.subtitle}>Siswa dan mata pelajaran yang kamu ajar di Bimbel.in</p>
      </header>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <>
          <TutorSiswaSummary totalSiswa={semuaSiswa.length} mapel={mapelDiajar} isPending={isSummaryPending} />

          <TutorSiswaFilters
            search={search}
            jenjang={jenjang}
            mapelId={mapelId}
            mapel={mapelDiajar}
            mapelLoading={isSummaryPending}
            onSearchChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            onJenjangChange={(value) => {
              setJenjang(value)
              setPage(1)
            }}
            onMapelChange={(value) => {
              setMapelId(value)
              setPage(1)
            }}
          />

          <section className={styles.card} aria-label="Daftar siswa">
            <TutorSiswaTable
              siswa={siswa.slice((halaman - 1) * PAGE_SIZE, halaman * PAGE_SIZE)}
              isPending={isPending}
              filtered={filtered}
            />
            <div className={styles.footer}>
              <Pagination page={halaman} pageSize={PAGE_SIZE} total={siswa.length} onPageChange={setPage} />
            </div>
          </section>
        </>
      )}
    </div>
  )
}
