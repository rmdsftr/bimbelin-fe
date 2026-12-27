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
  nickname: string
  noHp: string | null
  namaBank: string | null
  noRekening: string | null
  lastLoginAt: string | null
  createdAt: string
}

export type UserData = Pick<UserDetail, 'nama' | 'nickname' | 'noHp' | 'namaBank' | 'noRekening'>

export type Me = User &
  UserData &
  Pick<UserDetail, 'lastLoginAt' | 'createdAt'> & {
    punyaPassword: boolean
  }

export type NewPassword = {
  passwordBaru: string
  passwordLama?: string
  idToken?: string
}

export type NewPasswordInput = {
  passwordBaru: string
  konfirmasiPassword: string
  passwordLama?: string
  idToken?: string | null
}

export type UserDataInput = Record<keyof UserData, string>

export type UserListParams = {
  search: string
  role?: Role
  status?: UserStatus
  page: number
  pageSize: number
}

export type CreateUserInput = {
  nama: string
  nickname: string
  email: string
  role: Role | null
  noHp: string
  namaBank: string
  noRekening: string
}

export type NewUser = {
  nama: string
  nickname: string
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
