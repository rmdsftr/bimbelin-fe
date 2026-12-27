import { Search } from 'lucide-react'
import { useJenjangList } from '@/modules/bahan-ajar'
import { FilterDropdown } from '@/shared/components'
import { Input, Skeleton } from '@/shared/ui'
import type { JenjangFilter } from '../labels'
import styles from './SiswaFilters.module.css'

type TutorSiswaFiltersProps = {
  search: string
  jenjang: JenjangFilter
  mapelId: string
  mapel: { id: string; nama: string }[]
  mapelLoading: boolean
  onSearchChange: (search: string) => void
  onJenjangChange: (jenjang: JenjangFilter) => void
  onMapelChange: (mapelId: string) => void
}

export function TutorSiswaFilters({
  search,
  jenjang,
  mapelId,
  mapel,
  mapelLoading,
  onSearchChange,
  onJenjangChange,
  onMapelChange,
}: TutorSiswaFiltersProps) {
  const { jenjang: jenjangList, isPending: jenjangLoading } = useJenjangList()
  const jenjangOptions = [
    { value: 'semua', label: 'Semua' },
    ...jenjangList.map((item) => ({ value: item.jenjang, label: item.jenjang })),
  ]
  const mapelOptions = [{ value: '', label: 'Semua' }, ...mapel.map((item) => ({ value: item.id, label: item.nama }))]

  return (
    <div className={styles.filters}>
      <Input
        type="search"
        className={styles.search}
        prefix={<Search />}
        placeholder="Cari nama siswa"
        aria-label="Cari nama siswa"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className={styles.dropdowns}>
        {jenjangLoading ? (
          <span className={styles.dropdownSkeleton}>
            <Skeleton height="var(--control-height)" className={styles.pill} />
          </span>
        ) : (
          <FilterDropdown label="Jenjang" options={jenjangOptions} value={jenjang} onChange={onJenjangChange} />
        )}
        {mapelLoading ? (
          <span className={styles.dropdownSkeleton}>
            <Skeleton height="var(--control-height)" className={styles.pill} />
          </span>
        ) : (
          <FilterDropdown label="Mapel" options={mapelOptions} value={mapelId} onChange={onMapelChange} />
        )}
      </div>
    </div>
  )
}
