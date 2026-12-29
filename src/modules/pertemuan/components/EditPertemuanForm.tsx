import type { FormEvent } from 'react'
import { Info } from 'lucide-react'
import { Button } from '@/shared/ui'
import { useEditPertemuan } from '../hooks'
import type { JadwalPertemuan } from '../types'
import { jamSelesaiPertemuan } from '../validation'
import { JadwalPertemuanFields } from './JadwalPertemuanFields'
import styles from './TambahPertemuanForm.module.css'

type EditPertemuanFormProps = {
  pertemuan: JadwalPertemuan
  jadwalTerkunci: boolean
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function EditPertemuanForm({
  pertemuan,
  jadwalTerkunci,
  onCancel,
  onSuccess,
  onError,
}: EditPertemuanFormProps) {
  const { jadwal, change, submit, fieldErrors, isPending } = useEditPertemuan(pertemuan, {
    onSuccess,
    onError,
    onUnchanged: onCancel,
  })
  const jamSelesai = jamSelesaiPertemuan(jadwal.jamMulai, jadwal.durasi)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit()
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        {jadwalTerkunci && (
          <p className={styles.hint}>
            <Info aria-hidden="true" />
            Jadwal tidak bisa diubah karena sudah ada dokumentasi atau absensi.
          </p>
        )}
        <JadwalPertemuanFields
          value={jadwal}
          jadwalTerkunci={jadwalTerkunci}
          onChange={change}
          errors={fieldErrors}
          durasiHint={jamSelesai ? `Selesai pukul ${jamSelesai}` : undefined}
        />
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending}>
          {isPending ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}
