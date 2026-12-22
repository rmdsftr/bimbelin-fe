import logo from '@/assets/logo.png'
import logoBlue from '@/assets/logo-blue.png'
import logoGreen from '@/assets/logo-green.png'
import { useTheme } from '@/shared/hooks/useTheme'
import { Divider } from '@/shared/ui'
import { GoogleLoginButton } from '../components/GoogleLoginButton'
import { LoginForm } from '../components/LoginForm'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { theme } = useTheme()

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>
          <img src={logo} alt="" className={styles.emblem} />
          <img src={theme === 'dark' ? logoGreen : logoBlue} alt="Bimbel.in" className={styles.logo} />
        </h1>
        <p className={styles.subtitle}>Masuk ke akun Bimbelin kamu untuk melanjutkan.</p>
      </header>
      <div className={styles.body}>
        <LoginForm />
        <Divider>atau</Divider>
        <GoogleLoginButton />
      </div>
    </>
  )
}
