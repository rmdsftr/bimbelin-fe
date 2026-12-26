import { useParams } from 'react-router'
import { CalendarDays, UserRound } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { Breadcrumbs, SectionCard } from '@/shared/components'
import { Alert, Badge, Skeleton } from '@/shared/ui'
import { ItemHonorCard } from '../components/ItemHonorCard'
import { PembayaranHonorCard } from '../components/PembayaranHonorCard'
import { RingkasanHonor } from '../components/RingkasanHonor'
import { useHonorDetail } from '../hooks'
import { tagihanStatusLabel, tagihanStatusTone } from '../labels'
import styles from './TagihanDetailPage.module.css'

export function TutorHonorDetailPage() {
  const { id = '' } = useParams()
  const { honor, errorMessage } = useHonorDetail(id)

  const currentLabel = errorMessage ? 'Detail Honor' : (honor?.nomor ?? <Skeleton width={120} height={14} />)

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Breadcrumbs items={[{ label: 'Honor', to: '/tutor/honor' }, { label: currentLabel }]} />
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <>
          <header className={styles.heading}>
            {honor ? (
              <>
                <div className={styles.titleRow}>
                  <h1 className={styles.title}>{honor.nomor}</h1>
                  <Badge tone={tagihanStatusTone[honor.status]}>{tagihanStatusLabel[honor.status]}</Badge>
                </div>
                <div className={styles.meta}>
                  <span className={styles.metaItem}>
                    <CalendarDays aria-hidden="true" />
                    {formatTanggal(honor.tanggal)}
                  </span>
                  {honor.dibuatOleh && (
                    <span className={styles.metaItem}>
                      <UserRound aria-hidden="true" />
                      Dibuat oleh {honor.dibuatOleh}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <>
                <Skeleton width={220} height={24} />
                <Skeleton width={260} height={14} />
              </>
            )}
          </header>

          <div className={styles.columns}>
            <div className={styles.main}>
              {honor ? (
                <ItemHonorCard honor={honor} readOnly />
              ) : (
                <SectionCard title="Item Honor">
                  <Skeleton height={220} className={styles.blockSkeleton} />
                </SectionCard>
              )}
              {honor ? (
                <PembayaranHonorCard honor={honor} readOnly />
              ) : (
                <SectionCard title="Pembayaran">
                  <Skeleton height={120} className={styles.blockSkeleton} />
                </SectionCard>
              )}
            </div>
            <div className={styles.aside}>
              {honor ? (
                <RingkasanHonor honor={honor} readOnly />
              ) : (
                <SectionCard title="Ringkasan">
                  <Skeleton height={200} className={styles.blockSkeleton} />
                </SectionCard>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
