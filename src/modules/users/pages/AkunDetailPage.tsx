import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Ban, CircleCheck, CreditCard, Landmark, Mail, Phone, RotateCcw, Tag, Trash2, User, UserCog } from 'lucide-react'
import ilustrasiKosong from '@/assets/empty4.png'
import { TambahMapelTutorButton, TutorMapelSection } from '@/modules/bahan-ajar'
import { TutorSiswaSection } from '@/modules/siswa'
import { HonorTutorSection } from '@/modules/tagihan'
import {
  ActionMenu,
  Breadcrumbs,
  ConfirmDialog,
  EmptyState,
  InfoList,
  SectionCard,
  TeksSalin,
  type InfoItem,
} from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Alert, Badge, Skeleton, TabPanel, Tabs } from '@/shared/ui'
import { FotoPengguna } from '../components/FotoPengguna'
import { useDeleteUser, useUpdateUserRole, useUpdateUserStatus, useUserDetail } from '../hooks'
import { roleLabel, statusLabel } from '../labels'
import type { Role, UserStatus } from '../types'
import styles from './AkunDetailPage.module.css'

type TabValue = 'profil' | 'mapel' | 'siswa' | 'honor'

const TABS: { value: TabValue; label: string }[] = [
  { value: 'profil', label: 'Profil Pengguna' },
  { value: 'mapel', label: 'Mapel Tutor' },
  { value: 'siswa', label: 'Siswa Tutor' },
  { value: 'honor', label: 'Riwayat Honor' },
]

const TABS_ID = 'akun-detail'

const toTab = (value: string | null): TabValue => TABS.find((tab) => tab.value === value)?.value ?? 'profil'

export function AkunDetailPage() {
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
  const { user, isPending, errorMessage } = useUserDetail(id)
  const { updateStatus, isPending: statusPending } = useUpdateUserStatus(id, {
    onSuccess: (message) => toast.success(message),
    onError: toast.error,
  })
  const changeStatus = (status: UserStatus) => {
    if (!statusPending) updateStatus(status)
  }
  const [roleOpen, setRoleOpen] = useState(false)
  const closeRole = () => setRoleOpen(false)
  const nextRole: Role = user?.role === 'owner' ? 'tutor' : 'owner'
  const { updateRole, isPending: rolePending } = useUpdateUserRole(id, {
    onSuccess: (message) => {
      closeRole()
      toast.success(message)
    },
    onError: toast.error,
  })
  const navigate = useNavigate()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const closeDelete = () => setDeleteOpen(false)
  const { remove, isPending: deleting } = useDeleteUser(id, {
    onSuccess: (message) => {
      closeDelete()
      navigate('/owner/akun')
      toast.success(message)
    },
    onError: toast.error,
  })

  const currentLabel = errorMessage ? 'Detail Akun' : (user?.nama ?? <Skeleton width={120} height={14} />)

  const dataPengguna: InfoItem[] = [
    { label: 'Nama', icon: User, value: user?.nama },
    { label: 'Nama Panggilan', icon: Tag, value: user?.nickname },
    { label: 'Email', icon: Mail, value: user?.email },
    { label: 'Role', icon: UserCog, value: user && roleLabel[user.role] },
    { label: 'No. HP', icon: Phone, value: user?.noHp },
    { label: 'Status', icon: CircleCheck, value: user && statusLabel[user.status] },
  ]

  const dataRekening: InfoItem[] = [
    { label: 'Bank / E-Wallet', icon: Landmark, value: user?.namaBank },
    {
      label: 'No. Rekening',
      icon: CreditCard,
      value: user?.noRekening && <TeksSalin teks={user.noRekening} label="Nomor rekening" />,
    },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Breadcrumbs items={[{ label: 'Kelola Akun', to: '/owner/akun' }, { label: currentLabel }]} />
        {user && (
          <ActionMenu
            label={`Aksi untuk ${user.nama}`}
            items={[
              user.status === 'aktif'
                ? { label: 'Nonaktifkan Akun', icon: Ban, onSelect: () => changeStatus('nonaktif') }
                : { label: 'Aktifkan Akun', icon: RotateCcw, onSelect: () => changeStatus('aktif') },
              { label: `Jadikan ${roleLabel[nextRole]}`, icon: UserCog, onSelect: () => setRoleOpen(true) },
              { label: 'Hapus Akun', icon: Trash2, tone: 'danger', onSelect: () => setDeleteOpen(true) },
            ]}
          />
        )}
      </div>

      <ConfirmDialog
        open={roleOpen}
        title={`Jadikan ${user?.nama ?? ''} sebagai ${roleLabel[nextRole]}?`}
        description="Pengguna akan keluar dan harus login kembali"
        confirmLabel="Simpan"
        tone="primary"
        loading={rolePending}
        onConfirm={() => updateRole(nextRole)}
        onClose={closeRole}
      />

      <ConfirmDialog
        open={deleteOpen}
        title={`Hapus akun ${user?.nama ?? ''}?`}
        description="Data mapel yang diajar akun ini juga akan dihapus"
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
          <header className={styles.identitas}>
            {user ? (
              <FotoPengguna user={user} className={styles.foto} />
            ) : (
              <Skeleton circle width={96} height={96} />
            )}
            <div className={styles.namaRole}>
              {user ? (
                <>
                  <h1>{user.nama}</h1>
                  <Badge tone={user.role === 'owner' ? 'primary' : 'info'}>{roleLabel[user.role]}</Badge>
                </>
              ) : (
                <>
                  <Skeleton width={180} height={22} />
                  <Skeleton width={56} height={20} />
                </>
              )}
            </div>
          </header>

          <Tabs id={TABS_ID} tabs={TABS} value={tab} onChange={changeTab} aria-label="Bagian detail akun" />

          {tab === 'profil' && (
            <TabPanel id={TABS_ID} value="profil" className={styles.panel}>
              <SectionCard title="Data Pengguna">
                <InfoList items={dataPengguna} isPending={isPending} />
              </SectionCard>
              <SectionCard title="Data Rekening">
                <InfoList items={dataRekening} isPending={isPending} />
              </SectionCard>
            </TabPanel>
          )}
          {tab === 'mapel' && (
            <TabPanel id={TABS_ID} value="mapel" className={styles.panel}>
              <section className={styles.section} aria-labelledby="mapel-tutor-title">
                <header className={styles.top}>
                  <div className={styles.heading}>
                    <h2 id="mapel-tutor-title" className={styles.title}>
                      Mapel Tutor
                    </h2>
                    <p className={styles.description}>Mata pelajaran yang diampu tutor</p>
                  </div>
                  <TambahMapelTutorButton tutorId={id} tutorNama={user?.nama} />
                </header>
                <TutorMapelSection tutorId={id} tutorNama={user?.nama} />
              </section>
            </TabPanel>
          )}
          {tab === 'siswa' && (
            <TabPanel id={TABS_ID} value="siswa" className={styles.panel}>
              <section className={styles.section} aria-labelledby="siswa-tutor-title">
                <header className={styles.heading}>
                  <h2 id="siswa-tutor-title" className={styles.title}>
                    Siswa Tutor
                  </h2>
                  <p className={styles.description}>Siswa yang pernah diajar tutor</p>
                </header>
                <TutorSiswaSection
                  tutorId={id}
                  empty={
                    <EmptyState
                      image={ilustrasiKosong}
                      title="Belum ada siswa tutor"
                      description="Daftar siswa akan muncul jika tutor sudah pernah mengajar"
                    />
                  }
                />
              </section>
            </TabPanel>
          )}
          {tab === 'honor' && (
            <TabPanel id={TABS_ID} value="honor" className={styles.panel}>
              <section className={styles.section} aria-labelledby="riwayat-honor-title">
                <header className={styles.heading}>
                  <h2 id="riwayat-honor-title" className={styles.title}>
                    Riwayat Honor
                  </h2>
                  <p className={styles.description}>Riwayat pembayaran honor tutor</p>
                </header>
                <HonorTutorSection
                  tutorId={id}
                  detailPath="/owner/tagihan/honor"
                  empty={
                    <EmptyState
                      image={ilustrasiKosong}
                      title="Belum ada honor"
                      description="Riwayat honor akan muncul jika sudah ada transaksi honor yang dibuat"
                    />
                  }
                />
              </section>
            </TabPanel>
          )}
        </>
      )}
    </div>
  )
}
