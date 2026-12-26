import { api, mapResult } from '@/shared/api'
import type {
  CreateUserRequest,
  CreateUserResponse,
  MeResponse,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
  UserDetailResponse,
  UserListItemResponse,
  UserListResponse,
  UserSummaryResponse,
} from './dto'
import type {
  NewUser,
  Role,
  User,
  UserDetail,
  UserList,
  UserListItem,
  UserListParams,
  UserStatus,
  UserSummary,
} from './types'

const toUser = (dto: MeResponse): User => ({
  id: dto.user_id,
  nama: dto.nama,
  email: dto.email,
  role: dto.role,
  foto: dto.foto,
})

const toUserListItem = (dto: UserListItemResponse): UserListItem => ({
  ...toUser(dto),
  status: dto.status,
})

const toUserDetail = (dto: UserDetailResponse): UserDetail => ({
  ...toUserListItem(dto),
  noHp: dto.no_hp,
  namaBank: dto.nama_bank,
  noRekening: dto.no_rekening,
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
  email: input.email.trim(),
  role: input.role,
  no_hp: optional(input.noHp),
  nama_bank: optional(input.namaBank),
  no_rekening: optional(input.noRekening),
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
  me: async () => toUser(await api.get<MeResponse>('/me')),
  list: async (params: UserListParams) => toUserList(await listUsers(params)),
  create: async (input: NewUser) =>
    mapResult(await api.post<CreateUserResponse>('/users', toCreateUserRequest(input)), toUserListItem),
  summary: async () => toUserSummary(await api.get<UserSummaryResponse>('/users/ringkasan')),
  detail: async (id: string) =>
    toUserDetail(await api.get<UserDetailResponse>(`/users/${encodeURIComponent(id)}`)),
  remove: (id: string) => api.delete<void>(`/users/${encodeURIComponent(id)}`),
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
