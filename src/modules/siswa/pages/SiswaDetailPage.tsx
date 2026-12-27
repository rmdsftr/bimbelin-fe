import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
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
  Tag,
  Trash2,
  User,
  UserRound,
} from 'lucide-react'
import { LaporanSiswaSection } from '@/modules/laporan'
import { RiwayatPenilaianSiswa } from '@/modules/pertemuan'
import { TagihanSiswaSection } from '@/modules/tagihan'
import { ActionMenu, Breadcrumbs, ConfirmDialog, InfoList, SectionCard, type InfoItem } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Alert, Modal, Skeleton, TabPanel, Tabs } from '@/shared/ui'
import { CatatanSiswa } from '../components/CatatanSiswa'
import { EditSiswaForm } from '../components/TambahSiswaForm'
import { TarifSiswa } from '../components/TarifSiswa'
import { useDeleteSiswa, useSiswaDetail, useUpdateSiswaStatus } from '../hooks'
import { statusLabel } from '../labels'
import styles from './SiswaDetailPage.module.css'

type TabValue = 'profil' | 'tarif' | 'tagihan' | 'penilaian' | 'laporan'

const TABS: { value: TabValue; label: string }[] = [
  { value: 'profil', label: 'Profil Siswa' },
  { value: 'tarif', label: 'Tarif' },
  { value: 'tagihan', label: 'Tagihan' },
  { value: 'penilaian', label: 'Penilaian' },
  { value: 'laporan', label: 'Laporan' },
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
        next.delete('laporan')
        return next
      },
      { replace: true },
    )
  const openLaporan = (laporanId: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', 'laporan')
        next.set('laporan', laporanId)
        return next
      },
      { replace: true },
    )
  const { siswa, isPending, errorMessage } = useSiswaDetail(id)
  const [editOpen, setEditOpen] = useState(false)
  const closeEdit = () => setEditOpen(false)
  const { updateStatus, isPending: statusPending } = useUpdateSiswaStatus(id, {
    onSuccess: (message) => toast.success(message),
    onError: toast.error,
  })
  const changeStatus = (status: 'aktif' | 'nonaktif') => {
    if (!statusPending) updateStatus(status)
  }
  const navigate = useNavigate()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const closeDelete = () => setDeleteOpen(false)
  const { remove, isPending: deleting } = useDeleteSiswa(id, {
    onSuccess: (message) => {
      closeDelete()
      navigate('/owner/siswa')
      toast.success(message)
    },
    onError: toast.error,
  })

  const currentLabel = errorMessage ? 'Detail Siswa' : (siswa?.nama ?? <Skeleton width={120} height={14} />)

  const dataSiswa: InfoItem[] = [
    { label: 'Nama', icon: User, value: siswa?.nama },
    { label: 'Nama Panggilan', icon: Tag, value: siswa?.nickname },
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
              { label: 'Edit Data', icon: Pencil, onSelect: () => setEditOpen(true) },
              siswa.status === 'aktif'
                ? { label: 'Nonaktifkan', icon: Ban, onSelect: () => changeStatus('nonaktif') }
                : { label: 'Aktifkan kembali', icon: RotateCcw, onSelect: () => changeStatus('aktif') },
              { label: 'Hapus Siswa', icon: Trash2, tone: 'danger', onSelect: () => setDeleteOpen(true) },
            ]}
          />
        )}
      </div>

      <Modal open={editOpen} onClose={closeEdit} title="Edit Data" description={siswa?.nama}>
        {editOpen && siswa && (
          <EditSiswaForm
            siswa={siswa}
            onCancel={closeEdit}
            onSuccess={(message) => {
              closeEdit()
              toast.success(message)
            }}
            onError={toast.error}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        title={`Hapus siswa ${siswa?.nama ?? ''}?`}
        description="Semua data siswa terkait juga akan dihapus"
        confirmLabel="Hapus"
        tone="danger"
        loading={deleting}
        onConfirm={remove}
        onClose={closeDelete}
      />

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
          {tab === 'tagihan' && (
            <TabPanel id={TABS_ID} value="tagihan" className={styles.panel}>
              <TagihanSiswaSection siswaId={id} />
            </TabPanel>
          )}
          {tab === 'penilaian' && (
            <TabPanel id={TABS_ID} value="penilaian" className={styles.panel}>
              <RiwayatPenilaianSiswa siswaId={id} onLaporanDibuat={openLaporan} />
            </TabPanel>
          )}
          {tab === 'laporan' && (
            <TabPanel id={TABS_ID} value="laporan" className={styles.panel}>
              <LaporanSiswaSection siswaId={id} bukaLaporanId={searchParams.get('laporan') ?? undefined} />
            </TabPanel>
          )}
        </>
      )}
    </div>
  )
}
