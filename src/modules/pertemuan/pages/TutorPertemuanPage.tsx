import { useState } from 'react'
import ilustrasiJadwal from '@/assets/empty3.png'
import { useSession } from '@/modules/users'
import { EmptyState, FilterDropdown } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { PertemuanFilters } from '../components/PertemuanFilters'
import { PertemuanSection } from '../components/PertemuanSection'
import { usePertemuanTutorList } from '../hooks'
import type { Pertemuan } from '../types'
import { riwayatStatusOptions, toPeriodeRange, type PeriodeFilter, type RiwayatStatusFilter } from '../labels'
import styles from './PertemuanPage.module.css'

const PAGE_SIZE = 6

const toDetail = (item: Pertemuan) => `/tutor/pertemuan/${item.id}`

export function TutorPertemuanPage() {
  const [search, setSearch] = useState('')
  const [periode, setPeriode] = useState<PeriodeFilter>({ preset: 'semua' })
  const [riwayatStatus, setRiwayatStatus] = useState<RiwayatStatusFilter>('semua')
  const [mendatangPage, setMendatangPage] = useState(1)
  const [riwayatPage, setRiwayatPage] = useState(1)
  const { user } = useSession()
  const tutorId = user?.id ?? ''
  const range = toPeriodeRange(periode)
  const debouncedSearch = useDebouncedValue(search, 300)

  const shared = {
    search: debouncedSearch,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    pageSize: PAGE_SIZE,
  }
  const mendatang = usePertemuanTutorList(tutorId, {
    ...shared,
    status: ['terjadwal'],
    urutan: 'asc',
    page: mendatangPage,
  })
  const riwayat = usePertemuanTutorList(tutorId, {
    ...shared,
    status: riwayatStatus === 'semua' ? ['selesai', 'batal'] : [riwayatStatus],
    urutan: 'desc',
    page: riwayatPage,
  })

  const filtered = Boolean(search.trim() || debouncedSearch.trim()) || periode.preset !== 'semua'

  const resetPages = () => {
    setMendatangPage(1)
    setRiwayatPage(1)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Pertemuan</h1>
          <p className={styles.subtitle}>Jadwal pertemuan kamu dengan siswa.</p>
        </div>
      </header>

      <PertemuanFilters
        search={search}
        periode={periode}
        onSearchChange={(value) => {
          setSearch(value)
          resetPages()
        }}
        onPeriodeChange={(value) => {
          setPeriode(value)
          resetPages()
        }}
      />

      <PertemuanSection
        title="Pertemuan Mendatang"
        description="Pertemuan yang sudah terjadwal, urut dari yang paling dekat."
        items={mendatang.pertemuan}
        total={mendatang.total}
        page={mendatangPage}
        pageSize={PAGE_SIZE}
        isPending={mendatang.isPending}
        errorMessage={mendatang.errorMessage}
        empty={
          filtered ? (
            'Tidak ada pertemuan mendatang.'
          ) : (
            <EmptyState
              image={ilustrasiJadwal}
              title="Tidak ada jadwal pertemuan mendatang"
              description="Pertemuan mendatang akan muncul jika sudah dibuat owner"
            />
          )
        }
        getHref={toDetail}
        onPageChange={setMendatangPage}
      />

      <hr className={styles.divider} />

      <PertemuanSection
        title="Riwayat Pertemuan"
        description="Pertemuan yang sudah selesai atau dibatalkan, urut dari yang terbaru."
        action={
          <FilterDropdown
            label="Status"
            options={riwayatStatusOptions}
            value={riwayatStatus}
            onChange={(value) => {
              setRiwayatStatus(value)
              setRiwayatPage(1)
            }}
          />
        }
        items={riwayat.pertemuan}
        total={riwayat.total}
        page={riwayatPage}
        pageSize={PAGE_SIZE}
        isPending={riwayat.isPending}
        errorMessage={riwayat.errorMessage}
        empty={
          filtered || riwayatStatus !== 'semua' ? (
            'Belum ada riwayat pertemuan.'
          ) : (
            <EmptyState
              title="Belum ada riwayat pertemuan"
              description="Riwayat akan muncul jika ada pertemuan kamu yang udah selesai atau dibatalkan"
            />
          )
        }
        getHref={toDetail}
        onPageChange={setRiwayatPage}
      />
    </div>
  )
}
