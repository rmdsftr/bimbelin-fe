import type { Role, UserStatus } from './types'

export type RoleFilter = Role | 'semua'
export type StatusFilter = UserStatus | 'semua'

export const roleLabel: Record<Role, string> = {
  owner: 'Owner',
  tutor: 'Tutor',
}

export const statusLabel: Record<UserStatus, string> = {
  aktif: 'Aktif',
  nonaktif: 'Nonaktif',
}

export const roleFilterOptions: { value: RoleFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'owner', label: roleLabel.owner },
  { value: 'tutor', label: roleLabel.tutor },
]

export const statusFilterOptions: { value: StatusFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'aktif', label: statusLabel.aktif },
  { value: 'nonaktif', label: statusLabel.nonaktif },
]
