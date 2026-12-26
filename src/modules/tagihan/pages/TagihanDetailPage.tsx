import { useLocation, useNavigate, useParams } from 'react-router'
import { CalendarDays, Mail, Phone, User, UserRound } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { Breadcrumbs, InfoList, SectionCard, type InfoItem } from '@/shared/components'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { Alert, Badge, Skeleton } from '@/shared/ui'
import { ItemTagihanCard } from '../components/ItemTagihanCard'
import { PembayaranTagihanCard } from '../components/PembayaranTagihanCard'
import { RingkasanTagihan } from '../components/RingkasanTagihan'
import { TagihanAksi } from '../components/TagihanAksi'
import { useTagihanDetail } from '../hooks'
import { tagihanStatusLabel, tagihanStatusTone } from '../labels'
import styles from './TagihanDetailPage.module.css'

export function TagihanDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const dariSiswaId = (useLocation().state as { siswaId?: string } | null)?.siswaId
  const tagihanSiswaPath = `/owner/siswa/${dariSiswaId}?tab=tagihan`
  const { tagihan, isPending, errorMessage } = useTagihanDetail(id)
  const isMobile = useMediaQuery('(max-width: 640px)')
  const aksi = tagihan?.status === 'draft' && (
    <TagihanAksi
      tagihanId={tagihan.id}
      onDeleted={() => navigate(dariSiswaId ? tagihanSiswaPath : '/owner/tagihan')}
    />
  )

  const currentLabel = errorMessage ? 'Detail Tagihan' : (tagihan?.nomor ?? <Skeleton width={120} height={14} />)
  const namaSiswaLabel = errorMessage ? 'Detail Siswa' : (tagihan?.siswa.nama ?? <Skeleton width={100} height={14} />)
  const breadcrumbs = dariSiswaId
    ? [
        { label: 'Data Siswa', to: '/owner/siswa' },
        { label: namaSiswaLabel, to: `/owner/siswa/${dariSiswaId}` },
        { label: 'Tagihan', to: tagihanSiswaPath },
        { label: currentLabel },
      ]
    : [{ label: 'Tagihan & Honor', to: '/owner/tagihan' }, { label: currentLabel }]

  const dataSiswa: InfoItem[] = [
    { label: 'Nama Siswa', icon: User, value: tagihan?.siswa.nama, wide: true },
    { label: 'Nama Wali', icon: UserRound, value: tagihan?.siswa.namaWali, wide: true },
    { label: 'No. HP Wali', icon: Phone, value: tagihan?.siswa.noHpWali, wide: true },
    { label: 'Email Wali', icon: Mail, value: tagihan?.siswa.emailWali, wide: true },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Breadcrumbs items={breadcrumbs} />
        {!isMobile && aksi}
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <>
          <header className={styles.heading}>
            {tagihan ? (
              <>
                <div className={styles.titleRow}>
                  <h1 className={styles.title}>{tagihan.nomor}</h1>
                  <Badge tone={tagihanStatusTone[tagihan.status]}>{tagihanStatusLabel[tagihan.status]}</Badge>
                </div>
                <div className={styles.meta}>
                  <span className={styles.metaItem}>
                    <CalendarDays aria-hidden="true" />
                    {formatTanggal(tagihan.tanggal)}
                  </span>
                  {tagihan.dibuatOleh && (
                    <span className={styles.metaItem}>
                      <UserRound aria-hidden="true" />
                      Dibuat oleh {tagihan.dibuatOleh}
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
              {tagihan ? (
                <ItemTagihanCard tagihan={tagihan} />
              ) : (
                <SectionCard title="Item Tagihan">
                  <Skeleton height={220} className={styles.blockSkeleton} />
                </SectionCard>
              )}
              {tagihan ? (
                <PembayaranTagihanCard tagihan={tagihan} />
              ) : (
                <SectionCard title="Pembayaran">
                  <Skeleton height={120} className={styles.blockSkeleton} />
                </SectionCard>
              )}
            </div>
            <div className={styles.aside}>
              {tagihan ? (
                <RingkasanTagihan tagihan={tagihan} />
              ) : (
                <SectionCard title="Ringkasan">
                  <Skeleton height={200} className={styles.blockSkeleton} />
                </SectionCard>
              )}
              <SectionCard title="Data Siswa & Wali">
                <InfoList items={dataSiswa} isPending={isPending} />
              </SectionCard>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
