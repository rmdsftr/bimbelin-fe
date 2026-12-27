import ilustrasiHonor from '@/assets/empty2.png'
import { EmptyState } from '@/shared/components'
import { HonorTutorSection } from '../components/HonorTutorSection'
import styles from './TagihanPage.module.css'

export function PembayaranPage() {
  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Honor</h1>
        <p className={styles.subtitle}>Lihat riwayat pembayaran honor kamu sebagai tutor di Bimbel.in</p>
      </header>
      <HonorTutorSection
        empty={
          <EmptyState
            image={ilustrasiHonor}
            title="Belum ada pembayaran honor"
            description="Riwayat pembayaran honor akan muncul jika sudah dibuat owner"
          />
        }
      />
    </div>
  )
}
