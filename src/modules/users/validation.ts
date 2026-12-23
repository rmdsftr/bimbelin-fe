import { EMAIL_PATTERN } from '@/shared/lib/form'
import type { CreateUserInput } from './types'

export type CreateUserErrors = Partial<Record<keyof CreateUserInput, string>>

export function validateCreateUser(input: CreateUserInput): CreateUserErrors {
  const errors: CreateUserErrors = {}
  const email = input.email.trim()

  if (!input.nama.trim()) errors.nama = 'Nama wajib diisi'

  if (!email) errors.email = 'Email wajib diisi'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Format email tidak valid, contoh: nama@email.com'

  if (!input.role) errors.role = 'Role wajib dipilih'

  return errors
}

export const hasErrors = (errors: CreateUserErrors) => Object.values(errors).some(Boolean)
