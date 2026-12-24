export type MeResponse = {
  user_id: string
  nama: string
  email: string
  role: 'owner' | 'tutor'
  foto: string | null
}

export type UserListItemResponse = {
  user_id: string
  nama: string
  email: string
  role: 'owner' | 'tutor'
  foto: string | null
  status: 'aktif' | 'nonaktif'
}

export type CreateUserRequest = {
  nama: string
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
