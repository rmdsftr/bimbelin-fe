export const fieldErrorId = (htmlFor: string) => `${htmlFor}-error`

export const fieldHintId = (htmlFor: string) => `${htmlFor}-hint`

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const NICKNAME_MAX = 100

export const validateNickname = (nickname: string) => {
  const value = nickname.trim()
  if (!value) return 'Nama panggilan wajib diisi'
  if (value.length > NICKNAME_MAX) return 'Nama panggilan maksimal 100 karakter'
  return undefined
}
