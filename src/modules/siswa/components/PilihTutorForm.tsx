import { useState, type FormEvent } from 'react'
import { UserCheck } from 'lucide-react'
import { useTutorOptions } from '@/modules/bahan-ajar'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, MultiCombobox } from '@/shared/ui'
import { useAddSiswaTutor } from '../hooks'
import type { SiswaTutor } from '../types'
import styles from './TarifSiswaForm.module.css'

type PilihTutorFormProps = {
  siswaId: string
  mapelId: string
  existingIds: string[]
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function PilihTutorForm({ siswaId, mapelId, existingIds, onCancel, onSuccess, onError }: PilihTutorFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useAddSiswaTutor(siswaId, mapelId, { onSuccess, onError })
  const { tutor, isLoading } = useTutorOptions(mapelId)
  const [selected, setSelected] = useState<SiswaTutor[]>([])
  const [search, setSearch] = useState('')

  const available = tutor.filter((item) => !existingIds.includes(item.id))
  const keyword = search.trim().toLowerCase()
  const options = available.filter((item) => item.nama.toLowerCase().includes(keyword))
  const emptyText = available.length
    ? 'Tutor tidak ditemukan'
    : tutor.length
      ? 'Semua tutor mapel ini sudah dipilih'
      : 'Belum ada tutor untuk mapel ini'

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(selected.map((item) => item.id))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Tutor" htmlFor="tutor_siswa" error={fieldErrors.tutor}>
          <MultiCombobox
            id="tutor_siswa"
            prefix={<UserCheck />}
            placeholder={selected.length ? 'Tambah tutor lain…' : 'Cari nama tutor…'}
            selected={selected}
            options={options}
            getKey={(item) => item.id}
            getLabel={(item) => item.nama}
            onAdd={(item) => {
              setSelected((prev) => [...prev, item])
              clearFieldError()
            }}
            onRemove={(item) => setSelected((prev) => prev.filter((picked) => picked.id !== item.id))}
            search={search}
            onSearchChange={setSearch}
            loading={isLoading}
            loadingText="Memuat tutor…"
            emptyText={emptyText}
            invalid={Boolean(fieldErrors.tutor)}
            aria-describedby={fieldErrors.tutor ? fieldErrorId('tutor_siswa') : undefined}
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
