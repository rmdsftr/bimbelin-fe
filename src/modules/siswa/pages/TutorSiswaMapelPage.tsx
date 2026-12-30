import { useSession } from '@/modules/users'
import { EmptyState } from '@/shared/components'
import { Alert } from '@/shared/ui'
import { TutorSiswaSection } from '../components/TutorSiswaSection'
import { TutorSiswaSummary } from '../components/TutorSiswaSummary'
import { useMapelDiajar } from '../hooks'
import styles from './DataSiswaPage.module.css'

export function TutorSiswaMapelPage() {
  const { user } = useSession()
  const tutorId = user?.id ?? ''
  const { mapel, totalSiswa, isPending, errorMessage } = useMapelDiajar(tutorId)

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Siswa &amp; Mapel</h1>
        <p className={styles.subtitle}>Siswa dan mata pelajaran yang kamu ajar di Bimbel.in</p>
      </header>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <>
          <TutorSiswaSummary totalSiswa={totalSiswa} mapel={mapel} isPending={isPending} />
          <TutorSiswaSection
            tutorId={tutorId}
            empty={
              <EmptyState
                title="Belum ada siswa"
                description="Siswa akan muncul jika sudah hadir di pertemuan kamu yang selesai"
              />
            }
          />
        </>
      )}
    </div>
  )
}
