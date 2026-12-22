import type { Role } from '@/modules/users'

export type LoginEmailInput = {
  email: string
  password: string
}

export type LoginGoogleInput = {
  idToken: string
}

export type LoginResult = {
  userId: string
  nama: string
  role: Role
}
