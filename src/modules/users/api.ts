import { api } from '@/shared/api'
import type {
  CreateUserRequest,
  CreateUserResponse,
  MeResponse,
  UserListItemResponse,
  UserListResponse,
} from './dto'
import type { NewUser, User, UserList, UserListItem, UserListParams, UserSummary } from './types'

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

const toUserList = (dto: UserListResponse): UserList => ({
  items: dto.items.map(toUserListItem),
  total: dto.total,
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

const countUsers = async (filter: Pick<UserListParams, 'role' | 'status'> = {}) =>
  (await listUsers({ search: '', page: 1, pageSize: 1, ...filter })).total

export const usersApi = {
  me: async () => toUser(await api.get<MeResponse>('/me')),
  list: async (params: UserListParams) => toUserList(await listUsers(params)),
  create: async (input: NewUser) =>
    toUserListItem(await api.post<CreateUserResponse>('/users', toCreateUserRequest(input))),
  summary: async (): Promise<UserSummary> => {
    const [total, totalTutor, totalAktif] = await Promise.all([
      countUsers(),
      countUsers({ role: 'tutor' }),
      countUsers({ status: 'aktif' }),
    ])
    return { total, totalTutor, totalAktif }
  },
}
