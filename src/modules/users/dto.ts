export type MeResponse = {
  user_id: string
  nama: string
  email: string
  role: 'owner' | 'tutor'
  foto: string | null
}
