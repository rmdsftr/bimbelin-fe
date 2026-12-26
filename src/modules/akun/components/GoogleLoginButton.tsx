import { GoogleButton } from '@/shared/components'
import type { LoginGoogleInput } from '../types'

type GoogleLoginButtonProps = {
  login: (input: LoginGoogleInput) => void
  isPending: boolean
  errorMessage: string | null
}

export function GoogleLoginButton({ login, isPending, errorMessage }: GoogleLoginButtonProps) {
  return (
    <GoogleButton
      label="Masuk dengan Google"
      onCredential={(idToken) => login({ idToken })}
      loading={isPending}
      errorMessage={errorMessage}
    />
  )
}
