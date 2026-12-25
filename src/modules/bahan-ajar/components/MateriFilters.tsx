import { Search } from 'lucide-react'
import { FilterDropdown } from '@/shared/components'
import { Input, Skeleton } from '@/shared/ui'
import { mapelStatusOptions } from '../labels'
import type { MateriStatus } from '../types'
import styles from './MateriFilters.module.css'

type Option = { value: string; label: string }

type MateriFiltersProps = {
  search: string
  jenjang: string
  mapelId: string
  status: MateriStatus
  jenjangOptions: Option[]
  mapelOptions: Option[]
  jenjangLoading: boolean
  mapelLoading: boolean
  onSearchChange: (search: string) => void
  onJenjangChange: (jenjang: string) => void
  onMapelChange: (mapelId: string) => void
  onStatusChange?: (status: MateriStatus) => void
}

export function MateriFilters({
  search,
  jenjang,
  mapelId,
  status,
  jenjangOptions,
  mapelOptions,
  jenjangLoading,
  mapelLoading,
  onSearchChange,
  onJenjangChange,
  onMapelChange,
  onStatusChange,
}: MateriFiltersProps) {
  return (
    <div className={styles.filters}>
      <Input
        type="search"
        className={styles.search}
        prefix={<Search />}
        placeholder="Cari topik, deskripsi, atau tujuan…"
        aria-label="Cari materi"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className={styles.dropdowns}>
        {jenjangLoading ? (
          <span className={styles.chipSkeleton}>
            <Skeleton height="var(--control-height)" className={styles.pill} />
          </span>
        ) : (
          <FilterDropdown label="Jenjang" options={jenjangOptions} value={jenjang} onChange={onJenjangChange} />
        )}
        {mapelLoading ? (
          <span className={styles.chipSkeleton}>
            <Skeleton height="var(--control-height)" className={styles.pill} />
          </span>
        ) : (
          <FilterDropdown label="Mapel" options={mapelOptions} value={mapelId} onChange={onMapelChange} />
        )}
        {onStatusChange && (
          <FilterDropdown
            label="Status"
            options={mapelStatusOptions}
            value={status}
            onChange={onStatusChange}
          />
        )}
      </div>
    </div>
  )
}
