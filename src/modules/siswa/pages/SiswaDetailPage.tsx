import { useParams, useSearchParams } from 'react-router'
import {
  Ban,
  CircleCheck,
  GraduationCap,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Presentation,
  RotateCcw,
  School,
  Trash2,
  User,
  UserRound,
} from 'lucide-react'
import { ActionMenu, Breadcrumbs, SectionCard } from '@/shared/components'
import { Alert, Skeleton, TabPanel, Tabs } from '@/shared/ui'
import { CatatanSiswa } from '../components/CatatanSiswa'
import { InfoList, type InfoItem } from '../components/InfoList'
import { TarifSiswa } from '../components/TarifSiswa'
import { useSiswaDetail } from '../hooks'
import { statusLabel } from '../labels'
import styles from './SiswaDetailPage.module.css'

type TabValue = 'profil' | 'tarif' | 'pertemuan' | 'penilaian'

const TABS: { value: TabValue; label: string }[] = [
  { value: 'profil', label: 'Profil Siswa' },
  { value: 'tarif', label: 'Tarif' },
  { value: 'pertemuan', label: 'Pertemuan' },
  { value: 'penilaian', label: 'Penilaian' },
]

const TABS_ID = 'siswa-detail'

const toTab = (value: string | null): TabValue =>
  TABS.find((tab) => tab.value === value)?.value ?? 'profil'

export function SiswaDetailPage() {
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
  const { siswa, isPending, errorMessage } = useSiswaDetail(id)

  const currentLabel = errorMessage ? 'Detail Siswa' : (siswa?.nama ?? <Skeleton width={120} height={14} />)

  const dataSiswa: InfoItem[] = [
    { label: 'Nama', icon: User, value: siswa?.nama },
    { label: 'NISN', icon: IdCard, value: siswa?.nisn },
    { label: 'Jenjang', icon: GraduationCap, value: siswa?.jenjang },
    { label: 'Kelas', icon: Presentation, value: siswa?.kelas },
    { label: 'Sekolah', icon: School, value: siswa?.sekolah },
    { label: 'Status', icon: CircleCheck, value: siswa && statusLabel[siswa.status] },
  ]

  const dataWali: InfoItem[] = [
    { label: 'Nama Wali', icon: UserRound, value: siswa?.wali.nama },
    { label: 'No. HP Wali', icon: Phone, value: siswa?.wali.noHp },
    { label: 'Email Wali', icon: Mail, value: siswa?.wali.email },
    { label: 'Alamat', icon: MapPin, value: siswa?.wali.alamat },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Breadcrumbs items={[{ label: 'Data Siswa', to: '/owner/siswa' }, { label: currentLabel }]} />
        {siswa && (
          <ActionMenu
            label={`Aksi untuk ${siswa.nama}`}
            items={[
              { label: 'Edit Data', icon: Pencil },
              siswa.status === 'aktif'
                ? { label: 'Nonaktifkan', icon: Ban }
                : { label: 'Aktifkan kembali', icon: RotateCcw },
              { label: 'Hapus Siswa', icon: Trash2, tone: 'danger' },
            ]}
          />
        )}
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <>
          <Tabs id={TABS_ID} tabs={TABS} value={tab} onChange={changeTab} aria-label="Bagian detail siswa" />

          {tab === 'profil' && (
            <TabPanel id={TABS_ID} value="profil" className={styles.panel}>
              <SectionCard title="Data Siswa">
                <InfoList items={dataSiswa} isPending={isPending} />
              </SectionCard>
              <SectionCard title="Data Wali Siswa">
                <InfoList items={dataWali} isPending={isPending} />
              </SectionCard>
              <CatatanSiswa catatan={siswa?.catatan} isPending={isPending} />
            </TabPanel>
          )}
          {tab === 'tarif' && (
            <TabPanel id={TABS_ID} value="tarif" className={styles.panel}>
              <TarifSiswa siswaId={id} siswa={siswa} />
            </TabPanel>
          )}
          {tab === 'pertemuan' && (
            <TabPanel id={TABS_ID} value="pertemuan" className={styles.panel}>
              <p className={styles.empty}>Data pertemuan siswa akan segera tersedia.</p>
            </TabPanel>
          )}
          {tab === 'penilaian' && (
            <TabPanel id={TABS_ID} value="penilaian" className={styles.panel}>
              <p className={styles.empty}>Data penilaian siswa akan segera tersedia.</p>
            </TabPanel>
          )}
        </>
      )}
    </div>
  )
}
