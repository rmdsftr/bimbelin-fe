import { useParams, useSearchParams } from 'react-router'
import { BookOpen, CalendarDays, CircleCheck, Clock, History, MapPin, StickyNote, Timer, UserRound } from 'lucide-react'
import { Breadcrumbs, InfoList, SectionCard, type InfoItem } from '@/shared/components'
import { Alert, Badge, Skeleton, TabPanel, Tabs } from '@/shared/ui'
import { PertemuanMateriList } from '../components/PertemuanMateriList'
import { PertemuanRingkasan } from '../components/PertemuanRingkasan'
import { PertemuanSiswaTable } from '../components/PertemuanSiswaTable'
import { PertemuanTutorTable } from '../components/PertemuanTutorTable'
import { usePertemuanDetail } from '../hooks'
import { formatTanggal, formatTanggalWaktu, statusLabel, statusTone } from '../labels'
import styles from './PertemuanDetailPage.module.css'

type TabValue = 'info' | 'materi' | 'penilaian' | 'selesai'

const TAB_VALUES: TabValue[] = ['info', 'materi', 'penilaian', 'selesai']

const TABS_ID = 'pertemuan-detail'

const toTab = (value: string | null): TabValue => TAB_VALUES.find((tab) => tab === value) ?? 'info'

export function PertemuanDetailPage() {
  const { id = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = toTab(searchParams.get('tab'))
  const changeTab = (value: TabValue) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', value)
        return next
      },
      { replace: true },
    )
  const { pertemuan, isPending, errorMessage } = usePertemuanDetail(id)

  const currentLabel = errorMessage ? 'Detail Pertemuan' : (pertemuan?.mapel ?? <Skeleton width={120} height={14} />)

  const tabs: { value: TabValue; label: string }[] = [
    { value: 'info', label: 'Info Pertemuan' },
    { value: 'materi', label: 'Materi Pertemuan' },
    { value: 'penilaian', label: 'Penilaian' },
    { value: 'selesai', label: 'Selesaikan Pertemuan' },
  ]

  const info: InfoItem[] = [
    { label: 'Mata Pelajaran', icon: BookOpen, value: pertemuan?.mapel },
    {
      label: 'Status',
      icon: CircleCheck,
      value: pertemuan && (
        <Badge tone={statusTone[pertemuan.status]} dot>
          {statusLabel[pertemuan.status]}
        </Badge>
      ),
    },
    { label: 'Tanggal', icon: CalendarDays, value: pertemuan && formatTanggal(pertemuan.tanggal) },
    { label: 'Waktu', icon: Clock, value: pertemuan && `${pertemuan.jamMulai} – ${pertemuan.jamSelesai}` },
    { label: 'Durasi', icon: Timer, value: pertemuan && `${pertemuan.durasi} menit` },
    { label: 'Lokasi', icon: MapPin, value: pertemuan?.lokasi },
    { label: 'Dibuat oleh', icon: UserRound, value: pertemuan?.dibuatOleh },
    { label: 'Diperbarui pada', icon: History, value: pertemuan && formatTanggalWaktu(pertemuan.diperbaruiPada) },
    { label: 'Catatan', icon: StickyNote, value: pertemuan?.catatan, wide: true },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Breadcrumbs items={[{ label: 'Pertemuan', to: '/owner/pertemuan' }, { label: currentLabel }]} />
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <>
          <Tabs id={TABS_ID} tabs={tabs} value={tab} onChange={changeTab} aria-label="Bagian detail pertemuan" />

          {tab === 'info' && (
            <TabPanel id={TABS_ID} value="info" className={styles.panel}>
              <SectionCard title="Info Pertemuan">
                <InfoList items={info} isPending={isPending} />
              </SectionCard>
              <PertemuanRingkasan pertemuan={pertemuan} isPending={isPending} />
              {pertemuan ? (
                <>
                  <PertemuanSiswaTable
                    pertemuanId={pertemuan.id}
                    mapelId={pertemuan.mapelId}
                    mapel={pertemuan.mapel}
                    siswa={pertemuan.siswa}
                  />
                  <PertemuanTutorTable
                    pertemuanId={pertemuan.id}
                    mapelId={pertemuan.mapelId}
                    totalPertemuan={pertemuan.totalPertemuan}
                    tutor={pertemuan.tutor}
                  />
                </>
              ) : (
                <>
                  <Skeleton height={200} />
                  <Skeleton height={200} />
                </>
              )}
            </TabPanel>
          )}
          {tab === 'materi' && (
            <TabPanel id={TABS_ID} value="materi" className={styles.panel}>
              {pertemuan ? <PertemuanMateriList pertemuanId={pertemuan.id} mapel={pertemuan.mapel} materi={pertemuan.materi} /> : <Skeleton height={240} />}
            </TabPanel>
          )}
          {tab === 'penilaian' && (
            <TabPanel id={TABS_ID} value="penilaian" className={styles.panel}>
              <p className={styles.empty}>Penilaian pertemuan akan segera tersedia.</p>
            </TabPanel>
          )}
          {tab === 'selesai' && (
            <TabPanel id={TABS_ID} value="selesai" className={styles.panel}>
              <p className={styles.empty}>Selesaikan pertemuan akan segera tersedia.</p>
            </TabPanel>
          )}
        </>
      )}
    </div>
  )
}
