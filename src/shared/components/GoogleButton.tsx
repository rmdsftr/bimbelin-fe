import { useRef } from 'react'
import { useGoogleSignInButton } from '@/shared/hooks/useGoogleSignInButton'
import { useTheme } from '@/shared/hooks/useTheme'
import { cx } from '@/shared/lib/cx'
import type { GoogleAccount } from '@/shared/lib/google-identity'
import { Alert, Button } from '@/shared/ui'
import { GoogleIcon } from './GoogleIcon'
import styles from './GoogleButton.module.css'

type GoogleButtonProps = {
  label: string
  account?: GoogleAccount | null
  onCredential: (idToken: string) => void
  loading?: boolean
  errorMessage?: string | null
}

export function GoogleButton({ label, account, onCredential, loading = false, errorMessage }: GoogleButtonProps) {
  const { theme } = useTheme()
  const container = useRef<HTMLDivElement>(null)
  const { error: buttonError } = useGoogleSignInButton(container, { onCredential, theme })

  const message = buttonError ?? errorMessage

  return (
    <div className={styles.wrapper}>
      {message && <Alert tone="danger">{message}</Alert>}
      <div className={styles.button} aria-busy={loading || undefined}>
        {account ? (
          <div className={cx(styles.visual, styles.account)}>
            {account.foto ? (
              <img src={account.foto} alt="" referrerPolicy="no-referrer" className={styles.foto} />
            ) : (
              <GoogleIcon />
            )}
            <span className={styles.info}>
              <span className={styles.nama}>{account.nama}</span>
              <span className={styles.email}>{account.email}</span>
            </span>
            <span className={styles.ganti} aria-hidden="true">
              Ganti
            </span>
          </div>
        ) : (
          <Button
            variant="outline"
            block
            loading={loading}
            tabIndex={-1}
            aria-hidden="true"
            className={styles.visual}
          >
            {!loading && <GoogleIcon />}
            {label}
          </Button>
        )}
        <div ref={container} className={styles.overlay} />
      </div>
    </div>
  )
}
