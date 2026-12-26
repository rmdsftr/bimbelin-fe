export type Role = 'owner' | 'tutor'

export type UserStatus = 'aktif' | 'nonaktif'

export type User = {
  id: string
  nama: string
  email: string
  role: Role
  foto: string | null
}

export type UserOption = Pick<User, 'id' | 'nama' | 'email'>

export type UserListItem = User & {
  status: UserStatus
}

export type UserDetail = UserListItem & {
  noHp: string | null
  namaBank: string | null
  noRekening: string | null
}

export type UserListParams = {
  search: string
  role?: Role
  status?: UserStatus
  page: number
  pageSize: number
}

export type CreateUserInput = {
  nama: string
  email: string
  role: Role | null
  noHp: string
  namaBank: string
  noRekening: string
}

export type NewUser = {
  nama: string
  email: string
  role: Role
  noHp?: string
  namaBank?: string
  noRekening?: string
}

export type UserSummary = {
  total: number
  totalTutor: number
  totalAktif: number
}

export type UserList = {
  items: UserListItem[]
  total: number
}
