import { useState, type FormEvent } from 'react'
import { BookOpen, UserRound } from 'lucide-react'
import { useUserOptions, type UserOption } from '@/modules/users'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, MultiCombobox, Select, Skeleton } from '@/shared/ui'
import { useCreateTutorMapel } from '../hooks'
import type { Mapel } from '../types'
import styles from './ModalForm.module.css'
import tutorStyles from './TutorMapelForm.module.css'

type TutorMapelFormProps = {
  tutorId?: string
  mapel: Mapel[]
  mapelLoading: boolean
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function TutorMapelForm({
  tutorId,
  mapel,
  mapelLoading,
  onCancel,
  onSuccess,
  onError,
}: TutorMapelFormProps) {
  const [mapelId, setMapelId] = useState('')
  const [tutor, setTutor] = useState<UserOption[]>([])
  const [search, setSearch] = useState('')
  const { submit, fieldErrors, clearFieldError, isPending } = useCreateTutorMapel({ onSuccess, onError })
  const { users: tutorOptions, isLoading: tutorLoading } = useUserOptions(search)

  const mapelOptions = mapel
    .filter((item) => item.status === 'aktif')
    .map((item) => ({ value: item.id, label: item.nama }))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ mapelId, tutorIds: tutorId ? [tutorId] : tutor.map((item) => item.id) })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Mata Pelajaran" htmlFor="mapel_tutor" error={fieldErrors.mapelId}>
          {mapelLoading ? (
            <Skeleton height="var(--control-height)" className={styles.controlSkeleton} />
          ) : (
            <Select
              id="mapel_tutor"
              prefix={<BookOpen />}
              options={mapelOptions}
              value={mapelId}
              onChange={(value) => {
                setMapelId(value)
                clearFieldError('mapelId')
              }}
              placeholder="Pilih mata pelajaran"
              searchable
              searchPlaceholder="Cari mata pelajaran…"
              emptyText="Mata pelajaran tidak ditemukan"
              invalid={Boolean(fieldErrors.mapelId)}
              aria-describedby={describedBy('mapel_tutor', fieldErrors.mapelId)}
            />
          )}
        </FormField>

        {!tutorId && (
          <FormField label="Tutor" htmlFor="tutor_mapel" error={fieldErrors.tutor}>
            <MultiCombobox
              id="tutor_mapel"
              prefix={<UserRound />}
              placeholder={tutor.length ? 'Tambah akun lain…' : 'Cari nama atau email akun…'}
              selected={tutor}
              options={tutorOptions}
              getKey={(item) => item.id}
              getLabel={(item) => item.nama}
              renderOption={(item) => (
                <span className={tutorStyles.option}>
                  <span className={tutorStyles.nama}>{item.nama}</span>
                  <span className={tutorStyles.email}>{item.email}</span>
                </span>
              )}
              onAdd={(item) => {
                setTutor((prev) => [...prev, item])
                clearFieldError('tutor')
              }}
              onRemove={(item) => setTutor((prev) => prev.filter((selected) => selected.id !== item.id))}
              search={search}
              onSearchChange={setSearch}
              loading={tutorLoading}
              loadingText="Memuat akun…"
              emptyText="Akun tidak ditemukan"
              invalid={Boolean(fieldErrors.tutor)}
              aria-describedby={describedBy('tutor_mapel', fieldErrors.tutor)}
            />
          </FormField>
        )}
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
