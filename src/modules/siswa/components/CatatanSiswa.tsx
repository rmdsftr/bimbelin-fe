import { StickyNote } from 'lucide-react'
import { Skeleton } from '@/shared/ui'
import styles from './CatatanSiswa.module.css'

type CatatanSiswaProps = {
  catatan?: string
  isPending: boolean
}

export function CatatanSiswa({ catatan, isPending }: CatatanSiswaProps) {
  return (
    <section className={styles.note} aria-labelledby="catatan-siswa-title">
      <header className={styles.header}>
        <StickyNote aria-hidden="true" />
        <h2 id="catatan-siswa-title" className={styles.title}>
          Catatan Tentang Siswa
        </h2>
      </header>
      {isPending ? (
        <div className={styles.skeleton}>
          <Skeleton width="80%" height={14} />
          <Skeleton width="50%" height={14} />
        </div>
      ) : catatan ? (
        <p className={styles.text}>{catatan}</p>
      ) : (
        <p className={styles.empty}>Belum ada catatan untuk siswa ini.</p>
      )}
    </section>
  )
}
