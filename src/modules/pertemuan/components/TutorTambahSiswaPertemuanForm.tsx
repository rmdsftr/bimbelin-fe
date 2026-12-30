import { useState, type FormEvent } from 'react'
import { UserRound } from 'lucide-react'
import { useCalonSiswa, type CalonSiswa } from '@/modules/siswa'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, MultiCombobox } from '@/shared/ui'
import { useTutorTambahSiswaPertemuan } from '../hooks'
import styles from './TambahPertemuanForm.module.css'

type TutorTambahSiswaPertemuanFormProps = {
  pertemuanId: string
  mapelId: string
  existingIds: string[]
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function TutorTambahSiswaPertemuanForm({
  pertemuanId,
  mapelId,
  existingIds,
  onCancel,
  onSuccess,
  onError,
}: TutorTambahSiswaPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useTutorTambahSiswaPertemuan(
    pertemuanId,
    existingIds.length,
    { onSuccess, onError },
  )
  const [siswa, setSiswa] = useState<CalonSiswa[]>([])
  const [search, setSearch] = useState('')
  const { siswa: calon, isLoading, errorMessage } = useCalonSiswa(mapelId, search)

  const changeSiswa = (value: CalonSiswa[]) => {
    setSiswa(value)
    clearFieldError()
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(siswa.map((item) => item.id))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Siswa" htmlFor="siswa_tambahan" error={fieldErrors.siswa}>
          <MultiCombobox
            id="siswa_tambahan"
            prefix={<UserRound />}
            placeholder={siswa.length ? 'Tambah siswa lain…' : 'Cari nama siswa…'}
            selected={siswa}
            options={calon.filter((item) => !existingIds.includes(item.id))}
            getKey={(item) => item.id}
            getLabel={(item) => item.nama}
            renderOption={(item) => (
              <span className={styles.option}>
                <span className={styles.optionNama}>{item.nama}</span>
                <span className={styles.optionMeta}>
                  {item.jenjang} · Kelas {item.kelas}
                </span>
              </span>
            )}
            onAdd={(item) => changeSiswa([...siswa, item])}
            onRemove={(item) => changeSiswa(siswa.filter((selected) => selected.id !== item.id))}
            search={search}
            onSearchChange={setSearch}
            loading={isLoading}
            loadingText="Memuat siswa…"
            emptyText={errorMessage ?? 'Siswa tidak ditemukan atau bukan siswa yang kamu ajar di mapel ini'}
            invalid={Boolean(fieldErrors.siswa)}
            aria-describedby={fieldErrors.siswa ? fieldErrorId('siswa_tambahan') : undefined}
          />
        </FormField>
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
