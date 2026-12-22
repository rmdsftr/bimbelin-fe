import { useEffect, useEffectEvent, useState, type RefObject } from 'react'
import { env } from '@/shared/config/env'
import { loadGoogleIdentity } from '@/shared/lib/google-identity'
import type { Theme } from '@/shared/lib/theme'

type Options = {
  onCredential: (idToken: string) => void
  theme: Theme
}

export function useGoogleSignInButton(
  container: RefObject<HTMLElement | null>,
  { onCredential, theme }: Options,
) {
  const [error, setError] = useState<string | null>(null)
  const handleCredential = useEffectEvent(onCredential)

  useEffect(() => {
    let cancelled = false

    loadGoogleIdentity()
      .then((identity) => {
        const el = container.current
        if (cancelled || !el) return

        identity.initialize({
          client_id: env.GOOGLE_CLIENT_ID,
          callback: (response) => handleCredential(response.credential),
          ux_mode: 'popup',
        })

        el.replaceChildren()
        identity.renderButton(el, {
          type: 'standard',
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'center',
          width: Math.min(el.offsetWidth, 400),
          locale: 'id',
        })
        setError(null)
      })
      .catch(() => {
        if (!cancelled) setError('Tombol Google gagal dimuat. Periksa koneksi lalu muat ulang halaman.')
      })

    return () => {
      cancelled = true
    }
  }, [container, theme])

  return { error }
}
