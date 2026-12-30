import { useState, type ReactNode } from 'react'
import { Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { Alert } from '@/shared/ui'
import { useMapelDiajar, useTutorSiswa } from '../hooks'
import type { JenjangFilter } from '../labels'
import { TutorSiswaFilters } from './TutorSiswaFilters'
import { TutorSiswaTable } from './TutorSiswaTable'
import styles from './TutorSiswaSection.module.css'

const PAGE_SIZE = 10

type TutorSiswaSectionProps = {
  tutorId: string
  empty: ReactNode
}

export function TutorSiswaSection({ tutorId, empty }: TutorSiswaSectionProps) {
  const [search, setSearch] = useState('')
  const [jenjang, setJenjang] = useState<JenjangFilter>('semua')
  const [mapelId, setMapelId] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  const { mapel, isPending: isMapelPending, errorMessage: mapelError } = useMapelDiajar(tutorId)
  const { siswa, isPending, errorMessage: siswaError } = useTutorSiswa(tutorId, {
    search: debouncedSearch,
    jenjang: jenjang === 'semua' ? undefined : jenjang,
    mapelId: mapelId || undefined,
  })
  const errorMessage = mapelError ?? siswaError
  const filtered = Boolean(search.trim() || debouncedSearch || mapelId) || jenjang !== 'semua'
  const halaman = Math.min(page, Math.max(1, Math.ceil(siswa.length / PAGE_SIZE)))

  return (
    <>
      <TutorSiswaFilters
        search={search}
        jenjang={jenjang}
        mapelId={mapelId}
        mapel={mapel}
        mapelLoading={isMapelPending}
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

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <section className={styles.card} aria-label="Daftar siswa">
          <TutorSiswaTable
            siswa={siswa.slice((halaman - 1) * PAGE_SIZE, halaman * PAGE_SIZE)}
            isPending={isPending}
            filtered={filtered}
            empty={empty}
          />
          <div className={styles.footer}>
            <Pagination page={halaman} pageSize={PAGE_SIZE} total={siswa.length} onPageChange={setPage} />
          </div>
        </section>
      )}
    </>
  )
}
