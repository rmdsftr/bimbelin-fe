import { Trash2 } from 'lucide-react'
import { Avatar, IconButton, Skeleton } from '@/shared/ui'
import type { MapelTutor, MapelTutorItem } from '../types'
import styles from './MapelTutorCard.module.css'

type MapelTutorCardProps = {
  mapel: MapelTutor
  onRemove: (tutor: MapelTutorItem) => void
}

export function MapelTutorCard({ mapel, onRemove }: MapelTutorCardProps) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <h3 className={styles.title}>{mapel.nama}</h3>
        <span className={styles.count}>{mapel.totalTutor} tutor</span>
      </header>
      {mapel.tutor.length === 0 ? (
        <p className={styles.none}>Belum ada tutor</p>
      ) : (
        <ul className={styles.list}>
          {mapel.tutor.map((item) => (
            <li key={item.id} className={styles.item}>
              <Avatar nama={item.nama} foto={null} size="sm" />
              <span className={styles.nama}>{item.nama}</span>
              <IconButton
                aria-label={`Hapus ${item.nama} dari ${mapel.nama}`}
                className={styles.remove}
                onClick={() => onRemove(item)}
              >
                <Trash2 />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export function MapelTutorCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.header}>
        <Skeleton width={120} height={16} />
        <Skeleton width={48} />
      </div>
      <div className={styles.list}>
        {Array.from({ length: 2 }, (_, i) => (
          <span key={i} className={styles.item}>
            <Skeleton width={28} height={28} circle />
            <Skeleton width={130} />
          </span>
        ))}
      </div>
    </div>
  )
}
