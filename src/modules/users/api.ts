import { api, mapResult } from '@/shared/api'
import type {
  CreateUserRequest,
  CreateUserResponse,
  MeResponse,
  UpdatePasswordRequest,
  UpdateUserDataRequest,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
  UserDetailResponse,
  UserListItemResponse,
  UserListResponse,
  UserSummaryResponse,
} from './dto'
import type {
  Me,
  NewPassword,
  NewUser,
  Role,
  User,
  UserData,
  UserDetail,
  UserList,
  UserListItem,
  UserListParams,
  UserStatus,
  UserSummary,
} from './types'

const toUser = (dto: Omit<UserListItemResponse, 'status'>): User => ({
  id: dto.user_id,
  nama: dto.nama,
  email: dto.email,
  role: dto.role,
  foto: dto.foto,
})

const toMe = (dto: MeResponse): Me => ({
  ...toUser(dto),
  nickname: dto.nickname,
  noHp: dto.no_hp,
  namaBank: dto.nama_bank,
  noRekening: dto.no_rekening,
  lastLoginAt: dto.last_login_at,
  createdAt: dto.created_at,
  punyaPassword: dto.punya_password,
})

const toUserListItem = (dto: UserListItemResponse): UserListItem => ({
  ...toUser(dto),
  status: dto.status,
})

const toUserDetail = (dto: UserDetailResponse): UserDetail => ({
  ...toUserListItem(dto),
  nickname: dto.nickname,
  noHp: dto.no_hp,
  namaBank: dto.nama_bank,
  noRekening: dto.no_rekening,
  lastLoginAt: dto.last_login_at,
  createdAt: dto.created_at,
})

const toUserList = (dto: UserListResponse): UserList => ({
  items: dto.items.map(toUserListItem),
  total: dto.total,
})

const toUserSummary = (dto: UserSummaryResponse): UserSummary => ({
  total: dto.total_akun,
  totalTutor: dto.total_tutor,
  totalAktif: dto.total_akun_aktif,
})

const optional = (value?: string) => value?.trim() || undefined

const toCreateUserRequest = (input: NewUser): CreateUserRequest => ({
  nama: input.nama.trim(),
  nickname: input.nickname.trim(),
  email: input.email.trim(),
  role: input.role,
  no_hp: optional(input.noHp),
  nama_bank: optional(input.namaBank),
  no_rekening: optional(input.noRekening),
})

const toUpdateUserDataRequest = (changes: Partial<UserData>): UpdateUserDataRequest => ({
  nama: changes.nama,
  nickname: changes.nickname,
  no_hp: changes.noHp,
  nama_bank: changes.namaBank,
  no_rekening: changes.noRekening,
})

const toQuery = ({ search, role, status, page, pageSize }: UserListParams) => {
  const query = new URLSearchParams()
  const keyword = search.trim()
  if (keyword) query.set('search', keyword)
  if (role) query.set('role', role)
  if (status) query.set('status', status)
  query.set('page', String(page))
  query.set('page_size', String(pageSize))
  return query.toString()
}

const listUsers = (params: UserListParams) =>
  api.get<UserListResponse>(`/users?${toQuery(params)}`)

export const usersApi = {
  me: async () => toMe(await api.get<MeResponse>('/me')),
  list: async (params: UserListParams) => toUserList(await listUsers(params)),
  create: async (input: NewUser) =>
    mapResult(await api.post<CreateUserResponse>('/users', toCreateUserRequest(input)), toUserListItem),
  summary: async () => toUserSummary(await api.get<UserSummaryResponse>('/users/ringkasan')),
  detail: async (id: string) =>
    toUserDetail(await api.get<UserDetailResponse>(`/users/${encodeURIComponent(id)}`)),
  remove: (id: string) => api.delete<void>(`/users/${encodeURIComponent(id)}`),
  updateData: async (id: string, changes: Partial<UserData>) =>
    mapResult(
      await api.patch<UserDetailResponse>(`/users/data/${encodeURIComponent(id)}`, toUpdateUserDataRequest(changes)),
      toUserDetail,
    ),
  updateFoto: async (id: string, foto: File) => {
    const form = new FormData()
    form.append('foto', foto)
    return mapResult(
      await api.patch<UserDetailResponse>(`/users/foto/${encodeURIComponent(id)}`, form),
      toUserDetail,
    )
  },
  removeFoto: async (id: string) =>
    mapResult(await api.delete<UserDetailResponse>(`/users/foto/${encodeURIComponent(id)}`), toUserDetail),
  updatePassword: ({ passwordBaru, passwordLama, idToken }: NewPassword) =>
    api.patch<void>('/auth/password', {
      password_baru: passwordBaru,
      password_lama: passwordLama,
      id_token: idToken,
    } satisfies UpdatePasswordRequest),
  updateRole: async (id: string, role: Role) =>
    mapResult(
      await api.patch<UserDetailResponse>(`/users/role/${encodeURIComponent(id)}`, {
        role,
      } satisfies UpdateUserRoleRequest),
      toUserDetail,
    ),
  updateStatus: async (id: string, status: UserStatus) =>
    mapResult(
      await api.patch<UserDetailResponse>(`/users/status/${encodeURIComponent(id)}`, {
        status,
      } satisfies UpdateUserStatusRequest),
      toUserDetail,
    ),
}
