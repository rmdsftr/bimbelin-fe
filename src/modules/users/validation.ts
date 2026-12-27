import { EMAIL_PATTERN, validateNickname } from '@/shared/lib/form'
import type { CreateUserInput, NewPasswordInput, UserDataInput } from './types'

export type CreateUserErrors = Partial<Record<keyof CreateUserInput, string>>

const validateNama = (nama: string) => (nama.trim() ? undefined : 'Nama wajib diisi')

export function validateCreateUser(input: CreateUserInput): CreateUserErrors {
  const errors: CreateUserErrors = { nama: validateNama(input.nama), nickname: validateNickname(input.nickname) }
  const email = input.email.trim()

  if (!email) errors.email = 'Email wajib diisi'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Format email tidak valid, contoh: nama@email.com'

  if (!input.role) errors.role = 'Role wajib dipilih'

  return errors
}

export type UserDataErrors = Partial<Record<keyof UserDataInput, string>>

export const validateUserData = (input: UserDataInput): UserDataErrors => ({
  nama: validateNama(input.nama),
  nickname: validateNickname(input.nickname),
})

export type NewPasswordErrors = Partial<Record<keyof NewPasswordInput, string>>

export function validateNewPassword(input: NewPasswordInput): NewPasswordErrors {
  const errors: NewPasswordErrors = {}

  if (input.passwordLama === '') errors.passwordLama = 'Password lama wajib diisi'
  if (input.idToken === null) errors.idToken = 'Akun Google wajib dipilih'
  if (!input.passwordBaru) errors.passwordBaru = 'Password baru wajib diisi'

  if (!input.konfirmasiPassword) errors.konfirmasiPassword = 'Konfirmasi password wajib diisi'
  else if (input.konfirmasiPassword !== input.passwordBaru) errors.konfirmasiPassword = 'Konfirmasi password tidak sama'

  return errors
}

export const hasErrors = (errors: CreateUserErrors | UserDataErrors | NewPasswordErrors) => Object.values(errors).some(Boolean)
