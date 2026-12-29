import { useState, type FormEvent } from 'react'
import { UserCheck } from 'lucide-react'
import { useTutorOptions } from '@/modules/bahan-ajar'
import { FormField } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, MultiCombobox } from '@/shared/ui'
import { useTambahTutorPertemuan } from '../hooks'
import { formatBiaya, HONOR_KOSONG, parseHonor } from '../labels'
import styles from './TambahPertemuanForm.module.css'

type TutorOption = { id: string; nama: string }

type TambahTutorPertemuanFormProps = {
  pertemuanId: string
  mapelId: string
  totalPertemuan: number
  existingIds: string[]
  bagiHasilTutor: number
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function TambahTutorPertemuanForm({
  pertemuanId,
  mapelId,
  totalPertemuan,
  existingIds,
  bagiHasilTutor,
  onCancel,
  onSuccess,
  onError,
}: TambahTutorPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useTambahTutorPertemuan(
    pertemuanId,
    { existingCount: existingIds.length, bagiHasilTutor, totalPertemuan },
    { onSuccess, onError },
  )
  const [tutorSelected, setTutorSelected] = useState<TutorOption[]>([])
  const [search, setSearch] = useState('')
  const [honor, setHonor] = useState<Record<string, string>>({})

  const { tutor, isLoading } = useTutorOptions(mapelId)
  const available = tutor.filter((item) => !existingIds.includes(item.id))
  const keyword = search.trim().toLowerCase()
  const options = available.filter((item) => item.nama.toLowerCase().includes(keyword))

  const totalHonor = tutorSelected.reduce((sum, item) => sum + Number(honor[item.id] ?? 0), 0)
  const firstHonorId = tutorSelected[0] ? `honor_tambahan_${tutorSelected[0].id}` : ''

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(tutorSelected.map((item) => ({ tutorId: item.id, honor: honor[item.id] ?? '' })))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Tutor" htmlFor="tutor_tambahan" error={fieldErrors.tutor}>
          <MultiCombobox
            id="tutor_tambahan"
            prefix={<UserCheck />}
            placeholder={tutorSelected.length ? 'Tambah tutor lain…' : 'Cari nama tutor…'}
            selected={tutorSelected}
            options={options}
            getKey={(item) => item.id}
            getLabel={(item) => item.nama}
            onAdd={(item) => {
              setTutorSelected((prev) => [...prev, item])
              clearFieldError()
            }}
            onRemove={(item) => {
              setTutorSelected((prev) => prev.filter((selected) => selected.id !== item.id))
              setHonor((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== item.id)))
              clearFieldError()
            }}
            search={search}
            onSearchChange={setSearch}
            loading={isLoading}
            loadingText="Memuat tutor…"
            emptyText={available.length ? 'Tutor tidak ditemukan' : 'Tidak ada tutor lain untuk mapel ini'}
            invalid={Boolean(fieldErrors.tutor)}
            aria-describedby={describedBy('tutor_tambahan', fieldErrors.tutor)}
          />
        </FormField>

        {tutorSelected.length > 0 && (
          <FormField
            label="Honor Tutor (opsional)"
            htmlFor={firstHonorId}
            error={fieldErrors.honor}
            hint="Kosongkan kalau honornya belum ditentukan"
          >
            <div className={styles.box}>
              <ul className={styles.boxList}>
                {tutorSelected.map((item) => (
                  <li key={item.id} className={styles.honorNominalRow}>
                    <span className={styles.boxNama}>{item.nama}</span>
                    <Input
                      id={`honor_tambahan_${item.id}`}
                      className={styles.honorInput}
                      inputMode="decimal"
                      placeholder={HONOR_KOSONG}
                      autoComplete="off"
                      aria-label={`Honor ${item.nama}`}
                      prefix={<span className={styles.affixText}>Rp</span>}
                      value={formatBiaya(honor[item.id] ?? '')}
                      onChange={(e) => {
                        const value = parseHonor(e.target.value)
                        setHonor((prev) => ({ ...prev, [item.id]: value }))
                        clearFieldError('honor')
                      }}
                      aria-invalid={fieldErrors.honor ? true : undefined}
                      aria-describedby={fieldErrors.honor ? fieldErrorId(firstHonorId) : fieldHintId(firstHonorId)}
                    />
                  </li>
                ))}
              </ul>
              <div className={styles.boxTotal}>
                <span>Total honor tutor</span>
                <span className={styles.boxTotalAmount}>{formatRupiah(totalHonor)}</span>
              </div>
            </div>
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
