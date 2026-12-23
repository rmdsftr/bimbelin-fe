import logo from '@/assets/logo.png'
import logoBlue from '@/assets/logo-blue.png'
import { Divider } from '@/shared/ui'
import { GoogleLoginButton } from '../components/GoogleLoginButton'
import { LoginForm } from '../components/LoginForm'
import { useLoginEmail, useLoginGoogle } from '../hooks'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { clearError: clearEmailError, ...emailLogin } = useLoginEmail()
  const { clearError: clearGoogleError, ...googleLogin } = useLoginGoogle()

  const clearErrors = () => {
    clearEmailError()
    clearGoogleError()
  }

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>
          <img src={logo} alt="" className={styles.emblem} />
          <img src={logoBlue} alt="Bimbel.in" className={styles.logo} />
        </h1>
        <p className={styles.subtitle}>Masuk ke akun Bimbelin kamu untuk melanjutkan.</p>
      </header>
      <div className={styles.body}>
        <LoginForm {...emailLogin} onType={clearErrors} />
        <Divider>atau</Divider>
        <GoogleLoginButton {...googleLogin} />
      </div>
    </>
  )
}
