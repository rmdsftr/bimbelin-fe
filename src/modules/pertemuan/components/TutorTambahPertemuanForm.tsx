import { useState, type FormEvent } from 'react'
import { BookOpen, UserRound } from 'lucide-react'
import { useTutorMapelAll } from '@/modules/bahan-ajar'
import { useCalonSiswa, type CalonSiswa } from '@/modules/siswa'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, Input, MultiCombobox, Select, Skeleton } from '@/shared/ui'
import { useCreateTutorPertemuan, useJadwalPertemuanInput } from '../hooks'
import type { CreatedPertemuan } from '../types'
import { JadwalPertemuanFields } from './JadwalPertemuanFields'
import styles from './TambahPertemuanForm.module.css'

type TutorTambahPertemuanFormProps = {
  tutorId: string
  isOwner: boolean
  onCancel: () => void
  onSuccess: (message: string, created: CreatedPertemuan) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function TutorTambahPertemuanForm({
  tutorId,
  isOwner,
  onCancel,
  onSuccess,
  onError,
}: TutorTambahPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useCreateTutorPertemuan(
    { tutorId, isOwner },
    { onSuccess, onError },
  )
  const [mapelId, setMapelId] = useState('')
  const [siswa, setSiswa] = useState<CalonSiswa[]>([])
  const [search, setSearch] = useState('')

  const { mapel, isPending: mapelPending, errorMessage: mapelError } = useTutorMapelAll(tutorId)
  const { siswa: siswaOptions, isLoading: siswaLoading, errorMessage: siswaError } = useCalonSiswa(mapelId, search)
  const { jadwal, durasiHint, change: changeJadwal, resetDurasi } = useJadwalPertemuanInput(siswa)

  const changeSiswa = (value: CalonSiswa[]) => {
    setSiswa(value)
    resetDurasi()
    clearFieldError('siswa')
    clearFieldError('durasi')
  }

  const changeMapel = (value: string) => {
    if (value === mapelId) return
    setMapelId(value)
    setSearch('')
    changeSiswa([])
    clearFieldError('mapelId')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ mapelId, siswaIds: siswa.map((item) => item.id), ...jadwal })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Mata Pelajaran" htmlFor="mapel_pertemuan" error={fieldErrors.mapelId}>
          {mapelPending ? (
            <Skeleton height="var(--control-height)" className={styles.controlSkeleton} />
          ) : (
            <Select
              id="mapel_pertemuan"
              prefix={<BookOpen />}
              options={mapel.map((item) => ({ value: item.id, label: item.nama }))}
              value={mapelId}
              onChange={changeMapel}
              placeholder="Pilih mata pelajaran"
              searchable={mapel.length > 0}
              searchPlaceholder="Cari mata pelajaran…"
              emptyText={
                mapel.length ? 'Mata pelajaran tidak ditemukan' : (mapelError ?? 'Kamu belum punya mapel, hubungi owner')
              }
              invalid={Boolean(fieldErrors.mapelId)}
              aria-describedby={describedBy('mapel_pertemuan', fieldErrors.mapelId)}
            />
          )}
        </FormField>

        <FormField label="Siswa" htmlFor="siswa_pertemuan" error={fieldErrors.siswa}>
          {!mapelId ? (
            <Input id="siswa_pertemuan" prefix={<UserRound />} placeholder="Pilih mapel dulu" disabled readOnly />
          ) : (
            <MultiCombobox
              id="siswa_pertemuan"
              prefix={<UserRound />}
              placeholder={siswa.length ? 'Tambah siswa lain…' : 'Cari nama siswa…'}
              selected={siswa}
              options={siswaOptions}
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
              loading={siswaLoading}
              loadingText="Memuat siswa…"
              emptyText={siswaError ?? 'Siswa tidak ditemukan atau bukan siswa yang kamu ajar di mapel ini'}
              invalid={Boolean(fieldErrors.siswa)}
              aria-describedby={describedBy('siswa_pertemuan', fieldErrors.siswa)}
            />
          )}
        </FormField>

        <JadwalPertemuanFields
          value={jadwal}
          onChange={(field, value) => {
            changeJadwal(field, value)
            clearFieldError(field)
          }}
          errors={fieldErrors}
          durasiHint={durasiHint}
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
