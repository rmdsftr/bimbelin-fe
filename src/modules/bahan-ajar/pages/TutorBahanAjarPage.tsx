import { useSearchParams } from 'react-router'
import { useSession } from '@/modules/users'
import { MateriSection } from '../components/MateriSection'
import { useTutorMapelAll } from '../hooks'
import styles from './BahanAjarPage.module.css'

export function TutorBahanAjarPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const mapelId = searchParams.get('mapel') ?? undefined
  const { user } = useSession()
  const tutorId = user?.id ?? ''
  const mapelOptions = useTutorMapelAll(tutorId)

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Bahan Ajar</h1>
        <p className={styles.subtitle}>Materi pembelajaran untuk tiap jenjang dan mata pelajaran.</p>
      </header>

      <MateriSection
        mapelId={mapelId}
        status="aktif"
        mapelOptions={mapelOptions}
        onMapelChange={(mapel) => setSearchParams(mapel ? { mapel } : {}, { replace: true })}
      />
    </div>
  )
}
