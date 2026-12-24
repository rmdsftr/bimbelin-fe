import { Search } from 'lucide-react'
import { useJenjangList } from '@/modules/bahan-ajar'
import { FilterDropdown } from '@/shared/components'
import { Input, Skeleton } from '@/shared/ui'
import { statusFilterOptions, type JenjangFilter, type StatusFilter } from '../labels'
import styles from './SiswaFilters.module.css'

type SiswaFiltersProps = {
  search: string
  jenjang: JenjangFilter
  status: StatusFilter
  onSearchChange: (search: string) => void
  onJenjangChange: (jenjang: JenjangFilter) => void
  onStatusChange: (status: StatusFilter) => void
}

export function SiswaFilters({
  search,
  jenjang,
  status,
  onSearchChange,
  onJenjangChange,
  onStatusChange,
}: SiswaFiltersProps) {
  const { jenjang: jenjangList, isPending: jenjangLoading } = useJenjangList()
  const jenjangOptions = [
    { value: 'semua', label: 'Semua' },
    ...jenjangList.map((item) => ({ value: item.jenjang, label: item.jenjang })),
  ]

  return (
    <div className={styles.filters}>
      <Input
        type="search"
        className={styles.search}
        prefix={<Search />}
        placeholder="Cari nama siswa…"
        aria-label="Cari siswa"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className={styles.dropdowns}>
        {jenjangLoading ? (
          <span className={styles.dropdownSkeleton}>
            <Skeleton height="var(--control-height)" className={styles.pill} />
          </span>
        ) : (
          <FilterDropdown
            label="Jenjang"
            options={jenjangOptions}
            value={jenjang}
            onChange={onJenjangChange}
          />
        )}
        <FilterDropdown
          label="Status"
          options={statusFilterOptions}
          value={status}
          onChange={onStatusChange}
        />
      </div>
    </div>
  )
}
