import { api } from '@/shared/api'
import type {
  LoginEmailRequest,
  LoginEmailResponse,
  LoginGoogleRequest,
  LoginGoogleResponse,
} from './dto'
import type { LoginEmailInput, LoginGoogleInput, LoginResult } from './types'

const toLoginEmailRequest = (input: LoginEmailInput): LoginEmailRequest => ({
  email: input.email.trim(),
  password: input.password,
})

const toLoginGoogleRequest = (input: LoginGoogleInput): LoginGoogleRequest => ({
  id_token: input.idToken,
})

const toLoginResult = (dto: LoginEmailResponse | LoginGoogleResponse): LoginResult => ({
  userId: dto.user_id,
  nama: dto.nama,
  role: dto.role,
})

export const akunApi = {
  loginEmail: async (input: LoginEmailInput) =>
    toLoginResult(
      (await api.post<LoginEmailResponse>('/auth/login/email', toLoginEmailRequest(input))).data,
    ),
  loginGoogle: async (input: LoginGoogleInput) =>
    toLoginResult(
      (await api.post<LoginGoogleResponse>('/auth/login/google', toLoginGoogleRequest(input))).data,
    ),
  logout: () => api.post<void>('/auth/logout'),
}
