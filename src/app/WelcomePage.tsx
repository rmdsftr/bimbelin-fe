import { useNavigate } from 'react-router'
import logo from '@/assets/logo-hd.png'
import logoBlue from '@/assets/logo-blue.png'
import { cx } from '@/shared/lib/cx'
import { Button } from '@/shared/ui'
import styles from './WelcomePage.module.css'

type PolaBentuk = {
  atas: string
  kanan: string
  bawah: { cx: number; cy: number; r: number }
}

const POLA_MENDATAR: PolaBentuk = {
  atas: 'M-43.74 -24.79A9 9 0 0 0 -32.14 -19.38L-18 -24.53A3.2 3.2 0 0 0 -16.13 -28.17A54.2 54.2 0 0 1 0.04 -69.72A3.2 3.2 0 0 0 0.51 -72.77L-4.29 -85.97A9 9 0 0 0 -15.86 -91.28L-53.45 -77.6A9 9 0 0 0 -58.76 -66.03Z',
  kanan:
    'M89.97 -29.16A52 52 0 1 0 -13.86 -27.63A3.2 3.2 0 0 0 -9.22 -25.38A27 27 0 0 1 26.17 6.67A3.2 3.2 0 0 0 30.75 10.07A39.2 39.2 0 0 1 67.02 10.39A3.2 3.2 0 0 0 70.12 9.89A52 52 0 0 0 89.97 -29.16Z',
  bawah: { cx: 48.55, cy: 45, r: 37 },
}

const POLA_TEGAK: PolaBentuk = {
  atas: 'M-81.22 -65.36A9 9 0 0 0 -86.63 -53.76L-72.27 -14.29A9 9 0 0 0 -60.7 -8.98L-11.5 -26.89A3.2 3.2 0 0 0 -9.69 -30.74A52.2 52.2 0 0 1 -2.45 -65.42A3.2 3.2 0 0 0 -2.36 -67.82L-7.73 -82.59A9 9 0 0 0 -19.3 -87.9Z',
  kanan:
    'M80.42 -70A50 50 0 0 0 -7.15 -28.98A3.2 3.2 0 0 0 -3.28 -26.8A27 27 0 0 1 26.99 1.46A3.2 3.2 0 0 0 32.64 3.22A29.2 29.2 0 0 1 84.2 22L110 22L110 -70Z',
  bawah: { cx: 55, cy: 22, r: 27 },
}

function Pola({ bentuk, className }: { bentuk: PolaBentuk; className: string }) {
  return (
    <svg className={cx(styles.pola, className)} viewBox="0 0 100 100">
      <g className={styles.ayunan}>
        <path className={styles.atas} d={bentuk.atas} />
        <path className={styles.kanan} d={bentuk.kanan} />
        <circle className={styles.bawah} {...bentuk.bawah} />
      </g>
    </svg>
  )
}

export function WelcomePage() {
  const navigate = useNavigate()

  return (
    <main className={styles.page}>
      <div className={styles.latar} aria-hidden="true">
        <span className={styles.setengah} />
        <Pola bentuk={POLA_MENDATAR} className={styles.mendatar} />
        <Pola bentuk={POLA_TEGAK} className={styles.tegak} />
        <div className={styles.emblem}>
          <img src={logo} alt="" />
        </div>
      </div>
      <div className={styles.content}>
        <h1 className={styles.title}>
          <img src={logoBlue} alt="Bimbel.in" className={styles.logo} />
        </h1>
        <p className={styles.subtitle}>
          Kelola kegiatan bimbingan belajar untuk owner dan para tutor di Bimbel.in
        </p>
        <div className={styles.action}>
          <Button className={styles.masuk} onClick={() => navigate('/login')}>
            Masuk ke Aplikasi
          </Button>
        </div>
      </div>
    </main>
  )
}
