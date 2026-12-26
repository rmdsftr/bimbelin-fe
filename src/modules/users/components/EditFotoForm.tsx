import { useCallback, type FormEvent } from 'react'
import { Camera, Trash2 } from 'lucide-react'
import { Avatar, Button } from '@/shared/ui'
import { useUpdateUserFoto } from '../hooks'
import type { User } from '../types'
import formStyles from './DaftarAkunForm.module.css'
import styles from './EditFotoForm.module.css'

type EditFotoFormProps = {
  user: User
  file: File | null
  onPilih: () => void
  onHapus: () => void
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function EditFotoForm({ user, file, onPilih, onHapus, onCancel, onSuccess, onError }: EditFotoFormProps) {
  const { updateFoto, isPending } = useUpdateUserFoto(user.id, { onSuccess, onError })
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img || !file) return
      const url = URL.createObjectURL(file)
      img.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (file) updateFoto(file)
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit}>
      <div className={styles.body}>
        {file ? (
          <img ref={ref} alt={file.name} className={styles.foto} />
        ) : (
          <Avatar nama={user.nama} foto={user.foto} size="lg" />
        )}
        <div className={styles.aksi}>
          {user.foto && !file && (
            <Button variant="outline" className={styles.hapus} onClick={onHapus}>
              <Trash2 />
              Hapus Foto
            </Button>
          )}
          <Button variant="outline-primary" onClick={onPilih} disabled={isPending}>
            <Camera />
            {user.foto || file ? 'Ganti Foto' : 'Pilih Foto'}
          </Button>
        </div>
      </div>
      <footer className={formStyles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" disabled={!file} loading={isPending}>
          Simpan
        </Button>
      </footer>
    </form>
  )
}
