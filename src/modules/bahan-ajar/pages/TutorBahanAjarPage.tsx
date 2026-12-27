import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import { useSession } from '@/modules/users'
import { EmptyState } from '@/shared/components'
import { MateriSection } from '../components/MateriSection'
import { TutorMapelSection } from '../components/TutorMapelSection'
import { useTutorMapelAll } from '../hooks'
import styles from './BahanAjarPage.module.css'

export function TutorBahanAjarPage() {
  const [mapelId, setMapelId] = useState<string | undefined>()
  const { user } = useSession()
  const tutorId = user?.id ?? ''
  const mapelOptions = useTutorMapelAll(tutorId)

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Bahan Ajar</h1>
        <p className={styles.subtitle}>Materi pembelajaran untuk tiap jenjang dan mata pelajaran.</p>
      </header>

      <TutorMapelSection
        tutorId={tutorId}
        title="Mata Pelajaran"
        description="Mata pelajaran yang kamu ampu."
        empty={
          <EmptyState
            icon={BookOpen}
            title="Tidak ada data"
            description="Belum ada mata pelajaran yang kamu ampu"
          />
        }
        onOpenMateri={(mapel) => setMapelId(mapel.id)}
      />

      <hr className={styles.divider} />

      <MateriSection mapelId={mapelId} status="aktif" mapelOptions={mapelOptions} onMapelChange={setMapelId} />
    </div>
  )
}
