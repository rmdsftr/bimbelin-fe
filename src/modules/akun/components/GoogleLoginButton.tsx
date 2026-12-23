import { useRef } from 'react'
import { useGoogleSignInButton } from '@/shared/hooks/useGoogleSignInButton'
import { useTheme } from '@/shared/hooks/useTheme'
import { Alert, Button } from '@/shared/ui'
import type { LoginGoogleInput } from '../types'
import { GoogleIcon } from './GoogleIcon'
import styles from './GoogleLoginButton.module.css'

type GoogleLoginButtonProps = {
  login: (input: LoginGoogleInput) => void
  isPending: boolean
  errorMessage: string | null
}

export function GoogleLoginButton({ login, isPending, errorMessage }: GoogleLoginButtonProps) {
  const { theme } = useTheme()
  const container = useRef<HTMLDivElement>(null)
  const { error: buttonError } = useGoogleSignInButton(container, {
    onCredential: (idToken) => login({ idToken }),
    theme,
  })

  const message = buttonError ?? errorMessage

  return (
    <div className={styles.wrapper}>
      {message && <Alert tone="danger">{message}</Alert>}
      <div className={styles.button} aria-busy={isPending || undefined}>
        <Button
          variant="outline"
          block
          loading={isPending}
          tabIndex={-1}
          aria-hidden="true"
          className={styles.visual}
        >
          {!isPending && <GoogleIcon />}
          Masuk dengan Google
        </Button>
        <div ref={container} className={styles.overlay} />
      </div>
    </div>
  )
}
