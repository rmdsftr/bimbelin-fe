import { useState } from 'react'
import { useSession } from '@/modules/users'
import { FilterDropdown } from '@/shared/components'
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
        emptyText="Tidak ada pertemuan mendatang."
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
        emptyText="Belum ada riwayat pertemuan."
        getHref={toDetail}
        onPageChange={setRiwayatPage}
      />
    </div>
  )
}
