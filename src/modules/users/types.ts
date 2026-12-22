export type Role = 'owner' | 'tutor'

export type User = {
  id: string
  nama: string
  email: string
  role: Role
  foto: string | null
}
