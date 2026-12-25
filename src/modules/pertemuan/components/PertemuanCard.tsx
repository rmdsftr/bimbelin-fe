import { Link } from 'react-router'
import { CalendarDays, Clock, GraduationCap, MapPin, StickyNote, UserRound, type LucideIcon } from 'lucide-react'
import { Badge, Skeleton } from '@/shared/ui'
import { formatJam, formatTanggal, statusLabel, statusTone } from '../labels'
import type { Pertemuan } from '../types'
import styles from './PertemuanCard.module.css'

type InfoProps = {
  icon: LucideIcon
  label: string
  value: string
}

function Info({ icon: Icon, label, value }: InfoProps) {
  return (
    <div className={styles.info}>
      <span className={styles.infoIcon} aria-hidden="true">
        <Icon />
      </span>
      <div className={styles.infoText}>
        <dt className={styles.infoLabel}>{label}</dt>
        <dd className={styles.infoValue}>{value}</dd>
      </div>
    </div>
  )
}

export function PertemuanCard({ pertemuan, href }: { pertemuan: Pertemuan; href?: string }) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h3 className={styles.title}>
            {href ? (
              <Link to={href} className={styles.link}>
                {pertemuan.mapel}
              </Link>
            ) : (
              pertemuan.mapel
            )}
          </h3>
          <p className={styles.location}>
            <MapPin aria-hidden="true" />
            <span>{pertemuan.lokasi}</span>
          </p>
        </div>
        <Badge tone={statusTone[pertemuan.status]} dot>
          {statusLabel[pertemuan.status]}
        </Badge>
      </header>

      <dl className={styles.infoList}>
        <Info icon={CalendarDays} label="Tanggal" value={formatTanggal(pertemuan.tanggal)} />
        <Info icon={Clock} label="Waktu" value={formatJam(pertemuan.jamMulai, pertemuan.jamSelesai, pertemuan.durasi)} />
        <Info icon={UserRound} label="Tutor" value={pertemuan.tutor} />
        <Info icon={GraduationCap} label="Siswa" value={pertemuan.siswa} />
      </dl>

      <div className={styles.note}>
        <StickyNote className={styles.noteIcon} aria-hidden="true" />
        {pertemuan.catatan ? (
          <p className={styles.noteText}>{pertemuan.catatan}</p>
        ) : (
          <p className={styles.noteEmpty}>Tidak ada catatan</p>
        )}
      </div>
    </article>
  )
}

export function PertemuanCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.header}>
        <div className={styles.heading}>
          <Skeleton width={140} height={18} />
          <Skeleton width={180} />
        </div>
        <Skeleton width={84} height={22} />
      </div>
      <div className={styles.infoList}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={styles.info}>
            <Skeleton width={32} height={32} className={styles.circle} />
            <div className={styles.infoText}>
              <Skeleton width={48} height={10} />
              <Skeleton width={120} />
            </div>
          </div>
        ))}
      </div>
      <div className={styles.note}>
        <Skeleton width="70%" />
      </div>
    </div>
  )
}
