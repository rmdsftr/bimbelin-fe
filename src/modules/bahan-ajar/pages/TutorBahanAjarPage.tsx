import { useState } from 'react'
import { MateriSection } from '../components/MateriSection'
import styles from './BahanAjarPage.module.css'

export function TutorBahanAjarPage() {
  const [mapelId, setMapelId] = useState<string | undefined>()

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Bahan Ajar</h1>
        <p className={styles.subtitle}>Materi pembelajaran untuk tiap jenjang dan mata pelajaran.</p>
      </header>

      <MateriSection mapelId={mapelId} status="aktif" onMapelChange={setMapelId} />
    </div>
  )
}
