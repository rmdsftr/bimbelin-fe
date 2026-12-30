import { useRef, useState, type ChangeEvent } from 'react'
import {
  CalendarDays,
  Camera,
  CreditCard,
  Landmark,
  LockKeyhole,
  LogIn,
  Mail,
  Pencil,
  Phone,
  Settings,
  Tag,
} from 'lucide-react'
import logo from '@/assets/logo.png'
import { formatTanggalWaktu } from '@/modules/pertemuan'
import { ActionMenu, ConfirmDialog, type InfoItem } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Badge, IconButton, Modal } from '@/shared/ui'
import { EditDataForm } from '../components/EditDataForm'
import { EditFotoForm } from '../components/EditFotoForm'
import { FotoPengguna } from '../components/FotoPengguna'
import { UbahPasswordForm } from '../components/UbahPasswordForm'
import { useDeleteUserFoto, useSession } from '../hooks'
import { roleLabel } from '../labels'
import styles from './ProfilPage.module.css'

const waktu = (value: string | null) => value && formatTanggalWaktu(value)

export function ProfilPage() {
  const { user } = useSession()
  const fotoRef = useRef<HTMLInputElement>(null)
  const [fotoOpen, setFotoOpen] = useState(false)
  const [fotoBaru, setFotoBaru] = useState<File | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const closeFoto = () => {
    setFotoOpen(false)
    setFotoBaru(null)
  }
  const closeEdit = () => setEditOpen(false)
  const closePassword = () => setPasswordOpen(false)
  const [hapusFotoOpen, setHapusFotoOpen] = useState(false)
  const closeHapusFoto = () => setHapusFotoOpen(false)
  const { removeFoto, isPending: menghapusFoto } = useDeleteUserFoto(user?.id ?? '', {
    onSuccess: (message) => {
      closeHapusFoto()
      closeFoto()
      toast.success(message)
    },
    onError: toast.error,
  })

  const pilihFoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) setFotoBaru(file)
  }

  if (!user) return null

  const judulPassword = user.punyaPassword ? 'Ganti Password' : 'Buat Password'

  const dataPengguna: InfoItem[] = [
    { label: 'Nama Panggilan', icon: Tag, value: user.nickname },
    { label: 'Email', icon: Mail, value: user.email },
    { label: 'No. HP', icon: Phone, value: user.noHp },
    { label: 'Bank / E-Wallet', icon: Landmark, value: user.namaBank },
    { label: 'No. Rekening', icon: CreditCard, value: user.noRekening },
    { label: 'Login Terakhir', icon: LogIn, value: waktu(user.lastLoginAt) },
    { label: 'Akun Dibuat', icon: CalendarDays, value: waktu(user.createdAt) },
  ]

  return (
    <div className={styles.page}>
      <div className={styles.panelFoto}>
        <img src={logo} alt="" className={styles.lambang} />
        <div className={styles.bingkai}>
          <FotoPengguna user={user} className={styles.foto} />
          <IconButton
            aria-label="Edit Foto"
            title="Edit Foto"
            className={styles.kamera}
            onClick={() => setFotoOpen(true)}
          >
            <Camera />
          </IconButton>
          <input ref={fotoRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pilihFoto} />
        </div>
      </div>

      <div className={styles.panelData}>
        <header className={styles.kepala}>
          <div className={styles.identitas}>
            <h1>{user.nama}</h1>
            <Badge tone={user.role === 'owner' ? 'primary' : 'info'}>{roleLabel[user.role]}</Badge>
          </div>
          <ActionMenu
            label="Pengaturan Akun"
            buttonIcon={Settings}
            items={[
              { label: 'Edit Data', icon: Pencil, onSelect: () => setEditOpen(true) },
              { label: judulPassword, icon: LockKeyhole, onSelect: () => setPasswordOpen(true) },
            ]}
          />
        </header>

        <dl className={styles.data}>
          {dataPengguna.map(({ label, icon: Icon, value }) => (
            <div key={label} className={styles.item}>
              <Icon aria-hidden="true" />
              <dt>{label}</dt>
              <dd className={value ? undefined : styles.kosong}>{value || '-'}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Modal open={fotoOpen} onClose={closeFoto} title="Edit Foto" size="sm">
        {fotoOpen && (
          <EditFotoForm
            user={user}
            file={fotoBaru}
            onPilih={() => fotoRef.current?.click()}
            onHapus={() => setHapusFotoOpen(true)}
            onCancel={closeFoto}
            onSuccess={(message) => {
              closeFoto()
              toast.success(message)
            }}
            onError={toast.error}
          />
        )}
      </Modal>

      <Modal open={editOpen} onClose={closeEdit} title="Edit Data">
        {editOpen && (
          <EditDataForm
            user={user}
            onCancel={closeEdit}
            onSuccess={(message) => {
              closeEdit()
              toast.success(message)
            }}
            onError={toast.error}
          />
        )}
      </Modal>

      <Modal open={passwordOpen} onClose={closePassword} title={judulPassword} size="sm">
        {passwordOpen && (
          <UbahPasswordForm
            punyaPassword={user.punyaPassword}
            onCancel={closePassword}
            onSuccess={(message) => {
              closePassword()
              toast.success(message)
            }}
            onError={toast.error}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={hapusFotoOpen}
        title="Hapus foto profil?"
        confirmLabel="Hapus"
        tone="danger"
        loading={menghapusFoto}
        onConfirm={removeFoto}
        onClose={closeHapusFoto}
      />
    </div>
  )
}
