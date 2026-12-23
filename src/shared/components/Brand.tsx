import logo from '@/assets/logo.png'
import logoBlue from '@/assets/logo-blue.png'
import styles from './Brand.module.css'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={styles.brand}>
      <img src={logo} alt={compact ? 'Bimbel.in' : ''} className={styles.emblem} />
      {!compact && <img src={logoBlue} alt="Bimbel.in" className={styles.wordmark} />}
    </span>
  )
}
