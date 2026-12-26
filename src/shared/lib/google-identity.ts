type CredentialResponse = {
  credential: string
}

export type GoogleButtonOptions = {
  type?: 'standard' | 'icon'
  theme?: 'outline' | 'filled_blue' | 'filled_black'
  size?: 'large' | 'medium' | 'small'
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
  shape?: 'rectangular' | 'pill' | 'circle' | 'square'
  logo_alignment?: 'left' | 'center'
  width?: number
  locale?: string
}

export type GoogleIdentity = {
  initialize(config: {
    client_id: string
    callback: (response: CredentialResponse) => void
    ux_mode?: 'popup' | 'redirect'
  }): void
  renderButton(parent: HTMLElement, options: GoogleButtonOptions): void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } }
  }
}

export type GoogleAccount = {
  nama: string
  email: string
  foto: string | null
}

export function toGoogleAccount(idToken: string): GoogleAccount {
  const payload = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0))
  const claims = JSON.parse(new TextDecoder().decode(bytes)) as {
    email: string
    name?: string
    picture?: string
  }

  return { nama: claims.name ?? claims.email, email: claims.email, foto: claims.picture ?? null }
}

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

let loading: Promise<GoogleIdentity> | null = null

export function loadGoogleIdentity() {
  loading ??= new Promise<GoogleIdentity>((resolve, reject) => {
    const ready = window.google?.accounts?.id
    if (ready) return resolve(ready)

    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => {
      const identity = window.google?.accounts?.id
      if (identity) resolve(identity)
      else reject(new Error('Google Identity Services tidak tersedia'))
    }
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('Gagal memuat Google Identity Services'))
    }
    document.head.appendChild(script)
  })

  return loading
}
