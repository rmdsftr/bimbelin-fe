import { Search } from 'lucide-react'
import { FilterDropdown } from '@/shared/components'
import { Input } from '@/shared/ui'
import {
  jenjangFilterOptions,
  statusFilterOptions,
  type JenjangFilter,
  type StatusFilter,
} from '../labels'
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
  return (
    <div className={styles.filters}>
      <Input
        type="search"
        className={styles.search}
        prefix={<Search />}
        placeholder="Cari nama atau sekolah…"
        aria-label="Cari siswa"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className={styles.dropdowns}>
        <FilterDropdown
          label="Jenjang"
          options={jenjangFilterOptions}
          value={jenjang}
          onChange={onJenjangChange}
        />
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
