import { api } from '@/shared/api'
import type { MeResponse } from './dto'
import type { User } from './types'

const toUser = (dto: MeResponse): User => ({
  id: dto.user_id,
  nama: dto.nama,
  email: dto.email,
  role: dto.role,
  foto: dto.foto,
})

export const usersApi = {
  me: async () => toUser(await api.get<MeResponse>('/me')),
}
