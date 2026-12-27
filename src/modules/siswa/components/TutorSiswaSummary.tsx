import { BookOpen, Users } from 'lucide-react'
import { StatCard } from '@/shared/components'
import { Badge, Skeleton } from '@/shared/ui'
import styles from './TutorSiswaSummary.module.css'

type TutorSiswaSummaryProps = {
  totalSiswa: number
  mapel: { id: string; nama: string; totalSiswa: number }[]
  isPending: boolean
}

export function TutorSiswaSummary({ totalSiswa, mapel, isPending }: TutorSiswaSummaryProps) {
  return (
    <div className={styles.summary}>
      <StatCard label="Siswa" value={totalSiswa} icon={Users} loading={isPending} />
      <StatCard label="Mapel diajar" value={mapel.length} icon={BookOpen} tone="success" loading={isPending} />
      {isPending ? (
        <div className={styles.mapel} aria-hidden="true">
          <Skeleton width={120} height={22} className={styles.pill} />
          <Skeleton width={96} height={22} className={styles.pill} />
        </div>
      ) : (
        mapel.length > 0 && (
          <ul className={styles.mapel} aria-label="Jumlah siswa per mapel">
            {mapel.map((item) => (
              <li key={item.id}>
                <Badge>
                  {item.nama} · {item.totalSiswa} siswa
                </Badge>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  )
}
