import { useState, type FormEvent } from 'react'
import { LockKeyhole } from 'lucide-react'
import { FormField, GoogleButton } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { toGoogleAccount } from '@/shared/lib/google-identity'
import { Button, PasswordInput } from '@/shared/ui'
import { useUpdatePassword } from '../hooks'
import formStyles from './DaftarAkunForm.module.css'
import styles from './UbahPasswordForm.module.css'

type UbahPasswordFormProps = {
  punyaPassword: boolean
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const invalidProps = (id: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? fieldErrorId(id) : undefined,
})

export function UbahPasswordForm({ punyaPassword, onCancel, onSuccess, onError }: UbahPasswordFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useUpdatePassword({ onSuccess, onError })
  const [lupa, setLupa] = useState(false)
  const [idToken, setIdToken] = useState<string | null>(null)

  const gantiCara = () => {
    setLupa((prev) => !prev)
    setIdToken(null)
    clearFieldError('passwordLama')
    clearFieldError('idToken')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    submit({
      passwordBaru: String(form.get('password_baru') ?? ''),
      konfirmasiPassword: String(form.get('konfirmasi_password') ?? ''),
      passwordLama: punyaPassword && !lupa ? String(form.get('password_lama') ?? '') : undefined,
      idToken: punyaPassword && lupa ? idToken : undefined,
    })
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit} noValidate>
      <div className={formStyles.body}>
        {punyaPassword && (
          <div className={styles.verifikasi}>
            {lupa ? (
              <FormField label="Akun Google" htmlFor="akun_google" error={fieldErrors.idToken}>
                <GoogleButton
                  label="Pilih akun Google"
                  account={idToken ? toGoogleAccount(idToken) : null}
                  onCredential={(token) => {
                    setIdToken(token)
                    clearFieldError('idToken')
                  }}
                />
              </FormField>
            ) : (
              <FormField label="Password Lama" htmlFor="password_lama" error={fieldErrors.passwordLama}>
                <PasswordInput
                  id="password_lama"
                  name="password_lama"
                  prefix={<LockKeyhole />}
                  autoComplete="current-password"
                  autoFocus
                  onChange={() => clearFieldError('passwordLama')}
                  {...invalidProps('password_lama', fieldErrors.passwordLama)}
                />
              </FormField>
            )}
            <button type="button" className={styles.tautan} onClick={gantiCara} disabled={isPending}>
              {lupa ? 'Pakai password lama' : 'Lupa password lama?'}
            </button>
          </div>
        )}

        <FormField label="Password Baru" htmlFor="password_baru" error={fieldErrors.passwordBaru}>
          <PasswordInput
            id="password_baru"
            name="password_baru"
            prefix={<LockKeyhole />}
            autoComplete="new-password"
            autoFocus={!punyaPassword}
            onChange={() => clearFieldError('passwordBaru')}
            {...invalidProps('password_baru', fieldErrors.passwordBaru)}
          />
        </FormField>

        <FormField label="Konfirmasi Password Baru" htmlFor="konfirmasi_password" error={fieldErrors.konfirmasiPassword}>
          <PasswordInput
            id="konfirmasi_password"
            name="konfirmasi_password"
            prefix={<LockKeyhole />}
            autoComplete="new-password"
            onChange={() => clearFieldError('konfirmasiPassword')}
            {...invalidProps('konfirmasi_password', fieldErrors.konfirmasiPassword)}
          />
        </FormField>
      </div>

      <footer className={formStyles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending}>
          Simpan
        </Button>
      </footer>
    </form>
  )
}
