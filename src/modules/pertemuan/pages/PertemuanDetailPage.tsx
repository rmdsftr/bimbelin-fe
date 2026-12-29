import { useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { useSession } from '@/modules/users'
import { BookOpen, CalendarDays, CircleCheck, Clock, History, ListChecks, MapPin, StickyNote, Timer, UserRound } from 'lucide-react'
import { Breadcrumbs, InfoList, SectionCard, type InfoItem } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Alert, Badge, Button, Drawer, Skeleton, TabPanel, Tabs } from '@/shared/ui'
import { BatalkanPertemuanButton } from '../components/BatalkanPertemuanButton'
import { EditPertemuanButton } from '../components/EditPertemuanButton'
import { HapusPertemuanButton } from '../components/HapusPertemuanButton'
import { PertemuanMateriList } from '../components/PertemuanMateriList'
import { PertemuanPenilaian } from '../components/PertemuanPenilaian'
import { ProgresPertemuan } from '../components/ProgresPertemuan'
import { PertemuanRingkasan } from '../components/PertemuanRingkasan'
import { PertemuanSiswaTable } from '../components/PertemuanSiswaTable'
import { PertemuanTutorTable } from '../components/PertemuanTutorTable'
import { PertemuanSelesaiButton } from '../components/PertemuanSelesaiButton'
import { SelesaikanPertemuan } from '../components/SelesaikanPertemuan'
import { usePertemuanDetail } from '../hooks'
import { formatTanggal, formatTanggalWaktu, statusLabel, statusTone } from '../labels'
import { isJadwalTerkunci, isSiapDiselesaikan, lockedTabs, toUnlockedTab } from '../progres'
import styles from './PertemuanDetailPage.module.css'

type TabValue = 'info' | 'materi' | 'penilaian' | 'selesai'

const TAB_VALUES: TabValue[] = ['info', 'materi', 'penilaian', 'selesai']

const TABS_ID = 'pertemuan-detail'

const toTab = (value: string | null): TabValue => TAB_VALUES.find((tab) => tab === value) ?? 'info'

export function PertemuanDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedTab = toTab(searchParams.get('tab'))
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
  const { user } = useSession()
  const [progresOpen, setProgresOpen] = useState(false)
  const tutorRef = useRef<HTMLDivElement>(null)
  const scrollToTutor = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    tutorRef.current?.focus({ preventScroll: true })
    tutorRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }
  const editable = pertemuan?.status === 'terjadwal'
  const locked = lockedTabs(pertemuan?.progres)
  const tab = toUnlockedTab(requestedTab, locked)

  const currentLabel = errorMessage ? 'Detail Pertemuan' : (pertemuan?.mapel ?? <Skeleton width={120} height={14} />)

  const tabs: { value: TabValue; label: string; disabled?: boolean }[] = [
    { value: 'info', label: 'Info Pertemuan' },
    { value: 'materi', label: 'Materi Pertemuan' },
    { value: 'penilaian', label: 'Komponen Penilaian', disabled: locked.penilaian },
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
    <div className={cx(styles.page, styles.fullHeight)}>
      <div className={styles.topBar}>
        <Breadcrumbs items={[{ label: 'Pertemuan', to: '/owner/pertemuan' }, { label: currentLabel }]} />
        {pertemuan && (
          <div className={styles.actions}>
            <Button variant="outline-primary" onClick={() => setProgresOpen(true)}>
              <ListChecks />
              {editable ? 'Progres' : 'Riwayat'}
            </Button>
          </div>
        )}
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <>
          <Tabs id={TABS_ID} tabs={tabs} value={tab} onChange={changeTab} aria-label="Bagian detail pertemuan" />

          {tab === 'info' && (
            <TabPanel id={TABS_ID} value="info" className={styles.panel}>
              <SectionCard
                title="Info Pertemuan"
                action={
                  editable && (
                    <EditPertemuanButton pertemuan={pertemuan} jadwalTerkunci={isJadwalTerkunci(pertemuan.progres)} />
                  )
                }
                compactAction
              >
                <InfoList items={info} isPending={isPending} />
              </SectionCard>
              <PertemuanRingkasan pertemuan={pertemuan} isPending={isPending} onIsiHonor={scrollToTutor} />
              {pertemuan ? (
                <>
                  <PertemuanSiswaTable
                    pertemuanId={pertemuan.id}
                    mapelId={pertemuan.mapelId}
                    mapel={pertemuan.mapel}
                    siswa={pertemuan.siswa}
                    editable={editable}
                    editableKeuangan={pertemuan.status !== 'batal'}
                    sudahAbsensi={pertemuan.progres.absensi}
                  />
                  <div ref={tutorRef} className={styles.tutor} tabIndex={-1}>
                    <PertemuanTutorTable
                      pertemuanId={pertemuan.id}
                      mapelId={pertemuan.mapelId}
                      totalPertemuan={pertemuan.totalPertemuan}
                      tutor={pertemuan.tutor}
                      editable={editable}
                      editableKeuangan={pertemuan.status !== 'batal'}
                    />
                  </div>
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
              {pertemuan ? (
                <PertemuanMateriList
                  pertemuanId={pertemuan.id}
                  mapel={pertemuan.mapel}
                  jenjangIds={pertemuan.siswa.map((item) => item.jenjangId)}
                  materi={pertemuan.materi}
                  editable={editable}
                />
              ) : (
                <Skeleton height={240} />
              )}
            </TabPanel>
          )}
          {tab === 'penilaian' && (
            <TabPanel id={TABS_ID} value="penilaian" className={styles.panel}>
              {pertemuan ? (
                <PertemuanPenilaian
                  pertemuanId={pertemuan.id}
                  materi={pertemuan.materi}
                  tutorId={pertemuan.tutor.find((item) => item.tutorId === user?.id)?.tutorId ?? null}
                  tutorOptions={pertemuan.tutor}
                  editable={editable}
                />
              ) : (
                <Skeleton height={240} />
              )}
            </TabPanel>
          )}
          {tab === 'selesai' && (
            <TabPanel id={TABS_ID} value="selesai" className={styles.panel}>
              {pertemuan ? (
                <SelesaikanPertemuan
                  pertemuanId={pertemuan.id}
                  tutorId={pertemuan.tutor.find((item) => item.tutorId === user?.id)?.tutorId ?? null}
                  tanggal={pertemuan.tanggal}
                  jamMulai={pertemuan.jamMulai}
                  progres={pertemuan.progres}
                  dokumentasi={pertemuan.dokumentasi}
                  onLengkap={() => setProgresOpen(true)}
                  editable={editable && pertemuan.tutor.some((item) => item.tutorId === user?.id)}
                />
              ) : (
                <Skeleton height={240} />
              )}
            </TabPanel>
          )}
        </>
      )}

      {pertemuan && (
        <div className={styles.bottomActions}>
          <HapusPertemuanButton pertemuanId={pertemuan.id} onDeleted={() => navigate('/owner/pertemuan')} />
          {editable && (
            <BatalkanPertemuanButton
              pertemuanId={pertemuan.id}
              jumlahFoto={pertemuan.progres.dokumentasi}
              onBatal={() => changeTab('info')}
            />
          )}
        </div>
      )}

      {pertemuan && (
        <Drawer
          open={progresOpen}
          onClose={() => setProgresOpen(false)}
          title="Progres Pertemuan"
          footer={
            editable &&
            isSiapDiselesaikan(pertemuan.progres) && (
              <PertemuanSelesaiButton
                pertemuanId={pertemuan.id}
                onSelesai={() => {
                  setProgresOpen(false)
                  changeTab('info')
                }}
              />
            )
          }
        >
          <ProgresPertemuan progres={pertemuan.progres} />
        </Drawer>
      )}
    </div>
  )
}
