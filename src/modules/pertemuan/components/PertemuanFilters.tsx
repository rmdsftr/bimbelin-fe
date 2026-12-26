import { Search } from 'lucide-react'
import { useMapelList } from '@/modules/bahan-ajar'
import { FilterDropdown } from '@/shared/components'
import { Input, Skeleton } from '@/shared/ui'
import type { PeriodeFilter as Periode } from '../labels'
import { PeriodeFilter } from './PeriodeFilter'
import styles from './PertemuanFilters.module.css'

type PertemuanFiltersProps = {
  search: string
  periode: Periode
  mapel?: string
  onSearchChange: (search: string) => void
  onPeriodeChange: (periode: Periode) => void
  onMapelChange?: (mapel: string) => void
}

export function MapelFilter({ value, onChange }: { value: string; onChange: (mapel: string) => void }) {
  const { mapel: mapelList, isPending: mapelLoading } = useMapelList()
  const mapelOptions = [
    { value: '', label: 'Semua' },
    ...mapelList.map((item) => ({ value: item.id, label: item.nama })),
  ]

  return mapelLoading ? (
    <span className={styles.dropdownSkeleton}>
      <Skeleton height="var(--control-height)" className={styles.pill} />
    </span>
  ) : (
    <FilterDropdown label="Mapel" options={mapelOptions} value={value} onChange={onChange} />
  )
}

export function PertemuanFilters({
  search,
  periode,
  mapel,
  onSearchChange,
  onPeriodeChange,
  onMapelChange,
}: PertemuanFiltersProps) {
  return (
    <div className={styles.filters}>
      <Input
        type="search"
        className={styles.search}
        prefix={<Search />}
        placeholder="Cari mapel, siswa, atau tutor…"
        aria-label="Cari pertemuan"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className={styles.dropdowns}>
        <PeriodeFilter value={periode} onChange={onPeriodeChange} />
        {onMapelChange && <MapelFilter value={mapel ?? ''} onChange={onMapelChange} />}
      </div>
    </div>
  )
}
