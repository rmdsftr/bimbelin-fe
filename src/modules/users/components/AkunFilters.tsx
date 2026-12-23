import { Search } from 'lucide-react'
import { FilterDropdown } from '@/shared/components'
import { Input } from '@/shared/ui'
import {
  roleFilterOptions,
  statusFilterOptions,
  type RoleFilter,
  type StatusFilter,
} from '../labels'
import styles from './AkunFilters.module.css'

type AkunFiltersProps = {
  search: string
  role: RoleFilter
  status: StatusFilter
  onSearchChange: (search: string) => void
  onRoleChange: (role: RoleFilter) => void
  onStatusChange: (status: StatusFilter) => void
}

export function AkunFilters({
  search,
  role,
  status,
  onSearchChange,
  onRoleChange,
  onStatusChange,
}: AkunFiltersProps) {
  return (
    <div className={styles.filters}>
      <Input
        type="search"
        className={styles.search}
        prefix={<Search />}
        placeholder="Cari nama atau email…"
        aria-label="Cari akun"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className={styles.dropdowns}>
        <FilterDropdown label="Role" options={roleFilterOptions} value={role} onChange={onRoleChange} />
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
