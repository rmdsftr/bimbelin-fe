import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { CalendarDays, Clock, GraduationCap, MapPin, UserRound, type LucideIcon } from 'lucide-react'
import { NameSummary } from '@/shared/components'
import { Badge, Skeleton } from '@/shared/ui'
import { formatJam, formatTanggal, statusLabel, statusTone } from '../labels'
import type { Pertemuan } from '../types'
import styles from './PertemuanCard.module.css'

type InfoProps = {
  icon: LucideIcon
  label: string
  value: ReactNode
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

type PertemuanCardProps = {
  pertemuan: Pertemuan
  search: string
  href?: string
}

export function PertemuanCard({ pertemuan, search, href }: PertemuanCardProps) {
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
        <Info icon={UserRound} label="Tutor" value={<NameSummary names={pertemuan.tutor} search={search} />} />
        <Info icon={GraduationCap} label="Siswa" value={<NameSummary names={pertemuan.siswa} search={search} />} />
      </dl>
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
    </div>
  )
}
