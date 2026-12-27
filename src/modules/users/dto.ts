export type MeResponse = {
  user_id: string
  nama: string
  nickname: string
  email: string
  role: 'owner' | 'tutor'
  foto: string | null
  no_hp: string | null
  nama_bank: string | null
  no_rekening: string | null
  last_login_at: string | null
  created_at: string
  punya_password: boolean
}

export type UserListItemResponse = {
  user_id: string
  nama: string
  email: string
  role: 'owner' | 'tutor'
  foto: string | null
  status: 'aktif' | 'nonaktif'
}

export type UserDetailResponse = UserListItemResponse & {
  nickname: string
  no_hp: string | null
  nama_bank: string | null
  no_rekening: string | null
  punya_password: boolean
  google_terhubung: boolean
  last_login_at: string | null
  created_at: string
  updated_at: string
}

export type UpdateUserStatusRequest = {
  status: 'aktif' | 'nonaktif'
}

export type UpdateUserRoleRequest = {
  role: 'owner' | 'tutor'
}

export type UpdateUserDataRequest = {
  nama?: string
  nickname?: string
  no_hp?: string | null
  nama_bank?: string | null
  no_rekening?: string | null
}

export type UpdatePasswordRequest = {
  password_baru: string
  password_lama?: string
  id_token?: string
}

export type CreateUserRequest = {
  nama: string
  nickname: string
  email: string
  role: 'owner' | 'tutor'
  no_hp?: string
  nama_bank?: string
  no_rekening?: string
}

export type CreateUserResponse = UserListItemResponse

export type UserListResponse = {
  items: UserListItemResponse[]
  total: number
  page: number
  page_size: number
}

export type UserSummaryResponse = {
  total_akun: number
  total_tutor: number
  total_akun_aktif: number
}
