export type LoginEmailRequest = {
  email: string
  password: string
}

export type LoginEmailResponse = {
  user_id: string
  nama: string
  role: 'owner' | 'tutor'
}

export type LoginGoogleRequest = {
  id_token: string
}

export type LoginGoogleResponse = LoginEmailResponse
