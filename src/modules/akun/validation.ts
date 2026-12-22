import type { LoginEmailInput } from './types'

export type LoginEmailErrors = Partial<Record<keyof LoginEmailInput, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLoginEmail(input: LoginEmailInput): LoginEmailErrors {
  const errors: LoginEmailErrors = {}
  const email = input.email.trim()

  if (!email) errors.email = 'Email wajib diisi'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Format email tidak valid, contoh: nama@email.com'

  if (!input.password) errors.password = 'Password wajib diisi'

  return errors
}

export const hasErrors = (errors: LoginEmailErrors) => Object.values(errors).some(Boolean)
