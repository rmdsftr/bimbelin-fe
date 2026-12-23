import type { FormEvent } from 'react'
import { LockKeyhole, Mail } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Alert, Button, Input, PasswordInput } from '@/shared/ui'
import type { LoginEmailErrors } from '../validation'
import type { LoginEmailInput } from '../types'
import styles from './LoginForm.module.css'

const invalidProps = (id: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? fieldErrorId(id) : undefined,
})

type LoginFormProps = {
  login: (input: LoginEmailInput) => void
  clearFieldError: (field: keyof LoginEmailInput) => void
  fieldErrors: LoginEmailErrors
  isPending: boolean
  errorMessage: string | null
  onType: () => void
}

export function LoginForm({
  login,
  clearFieldError,
  fieldErrors,
  isPending,
  errorMessage,
  onType,
}: LoginFormProps) {

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    login({
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} onInput={onType} noValidate>
      {errorMessage && <Alert tone="danger">{errorMessage}</Alert>}

      <FormField label="Email" htmlFor="email" error={fieldErrors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          prefix={<Mail />}
          autoComplete="email"
          placeholder="nama@email.com"
          required
          autoFocus
          onChange={() => clearFieldError('email')}
          {...invalidProps('email', fieldErrors.email)}
        />
      </FormField>

      <FormField label="Password" htmlFor="password" error={fieldErrors.password}>
        <PasswordInput
          id="password"
          name="password"
          prefix={<LockKeyhole />}
          autoComplete="current-password"
          placeholder="Masukkan password"
          required
          onChange={() => clearFieldError('password')}
          {...invalidProps('password', fieldErrors.password)}
        />
      </FormField>

      <Button
        type="submit"
        block
        loading={isPending}
        className={styles.submit}
      >
        {isPending ? 'Memproses…' : 'Masuk'}
      </Button>
    </form>
  )
}
