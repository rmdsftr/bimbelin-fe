import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { FilterDropdown } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { Button } from '@/shared/ui'
import { PertemuanFilters } from '../components/PertemuanFilters'
import { PertemuanSection } from '../components/PertemuanSection'
import { usePertemuanList } from '../hooks'
import { riwayatStatusOptions, toPeriodeRange, type PeriodeFilter, type RiwayatStatusFilter } from '../labels'
import styles from './PertemuanPage.module.css'

const PAGE_SIZE = 6

export function PertemuanPage() {
  const [search, setSearch] = useState('')
  const [periode, setPeriode] = useState<PeriodeFilter>({ preset: 'semua' })
  const [mapel, setMapel] = useState('')
  const [riwayatStatus, setRiwayatStatus] = useState<RiwayatStatusFilter>('semua')
  const [mendatangPage, setMendatangPage] = useState(1)
  const [riwayatPage, setRiwayatPage] = useState(1)
  const range = toPeriodeRange(periode)
  const debouncedSearch = useDebouncedValue(search, 300)

  const shared = {
    search: debouncedSearch,
    mapel: mapel || undefined,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    pageSize: PAGE_SIZE,
  }
  const mendatang = usePertemuanList({ ...shared, status: ['terjadwal'], urutan: 'asc', page: mendatangPage })
  const riwayat = usePertemuanList({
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
          <p className={styles.subtitle}>Kelola jadwal pertemuan tutor dan siswa di Bimbel.in.</p>
        </div>
        <Button className={styles.addButton}>
          <CalendarPlus />
          Tambah Pertemuan
        </Button>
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
        mapel={mapel}
        onMapelChange={(value) => {
          setMapel(value)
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
        onPageChange={setRiwayatPage}
      />
    </div>
  )
}
