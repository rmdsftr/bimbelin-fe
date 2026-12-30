import { useNavigate, useParams } from 'react-router'
import { CalendarDays, CreditCard, Landmark, Phone, User, UserRound } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { Breadcrumbs, InfoList, SectionCard, TeksSalin, type InfoItem } from '@/shared/components'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { Alert, Badge, Skeleton } from '@/shared/ui'
import { HonorAksi } from '../components/HonorAksi'
import { ItemHonorCard } from '../components/ItemHonorCard'
import { PembayaranHonorCard } from '../components/PembayaranHonorCard'
import { RingkasanHonor } from '../components/RingkasanHonor'
import { useHonorDetail } from '../hooks'
import { tagihanStatusLabel, tagihanStatusTone } from '../labels'
import styles from './TagihanDetailPage.module.css'

export function HonorDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { honor, isPending, errorMessage } = useHonorDetail(id)
  const isMobile = useMediaQuery('(max-width: 640px)')
  const aksi = honor?.status === 'draft' && (
    <HonorAksi honorId={honor.id} onDeleted={() => navigate('/owner/tagihan?tab=pembayaran')} />
  )

  const currentLabel = errorMessage ? 'Detail Honor' : (honor?.nomor ?? <Skeleton width={120} height={14} />)

  const dataTutor: InfoItem[] = [
    { label: 'Nama Tutor', icon: User, value: honor?.tutor.nama, wide: true },
    { label: 'No. HP', icon: Phone, value: honor?.tutor.noHp, wide: true },
    { label: 'Bank / E-Wallet', icon: Landmark, value: honor?.tutor.namaBank, wide: true },
    {
      label: 'No. Rekening',
      icon: CreditCard,
      value: honor?.tutor.noRekening && <TeksSalin teks={honor.tutor.noRekening} label="Nomor rekening" />,
      wide: true,
    },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Breadcrumbs
          items={[{ label: 'Tagihan & Honor', to: '/owner/tagihan?tab=pembayaran' }, { label: currentLabel }]}
        />
        {!isMobile && aksi}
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
                {isMobile && aksi}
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
                <ItemHonorCard honor={honor} />
              ) : (
                <SectionCard title="Item Honor">
                  <Skeleton height={220} className={styles.blockSkeleton} />
                </SectionCard>
              )}
              {honor ? (
                <PembayaranHonorCard honor={honor} />
              ) : (
                <SectionCard title="Pembayaran">
                  <Skeleton height={120} className={styles.blockSkeleton} />
                </SectionCard>
              )}
            </div>
            <div className={styles.aside}>
              {honor ? (
                <RingkasanHonor honor={honor} />
              ) : (
                <SectionCard title="Ringkasan">
                  <Skeleton height={200} className={styles.blockSkeleton} />
                </SectionCard>
              )}
              <SectionCard title="Data Tutor">
                <InfoList items={dataTutor} isPending={isPending} />
              </SectionCard>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
