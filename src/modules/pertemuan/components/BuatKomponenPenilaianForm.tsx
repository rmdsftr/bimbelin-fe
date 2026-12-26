import { useState, type FormEvent } from 'react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, Select } from '@/shared/ui'
import { useBuatKomponenPenilaian } from '../hooks'
import type { PertemuanMateri, PertemuanTutor } from '../types'
import type { KomponenManualItem } from './komponen'
import { KomponenManualFields } from './KomponenManualFields'
import formStyles from './TambahPertemuanForm.module.css'
import optionStyles from './TambahMateriPertemuanForm.module.css'

type BuatKomponenPenilaianFormProps = {
  pertemuanId: string
  pertemuanSiswaId: string
  tutorId: string | null
  tutorOptions?: PertemuanTutor[]
  materi: PertemuanMateri[]
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const ERROR_ID = fieldErrorId('komponen_penilaian')
const MATERI_ID = 'materi_komponen_penilaian'
const TUTOR_ID = 'tutor_komponen_penilaian'

let komponenSequence = 0

const newItem = (): KomponenManualItem => ({ id: String(komponenSequence++), text: '' })

export function BuatKomponenPenilaianForm({
  pertemuanId,
  pertemuanSiswaId,
  tutorId,
  tutorOptions,
  materi,
  onCancel,
  onSuccess,
  onError,
}: BuatKomponenPenilaianFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending: saving } = useBuatKomponenPenilaian(
    pertemuanId,
    pertemuanSiswaId,
    { onSuccess, onError },
  )
  const [selectedTutorId, setSelectedTutorId] = useState(
    () => tutorId ?? (tutorOptions?.length === 1 ? tutorOptions[0].tutorId : ''),
  )
  const [materiId, setMateriId] = useState('')
  const [manual, setManual] = useState<KomponenManualItem[]>(() => [newItem()])
  const [autoFocusId, setAutoFocusId] = useState<string | null>(null)

  const invalid = Boolean(fieldErrors.komponen)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({
      tutorId: selectedTutorId,
      materiId,
      komponen: manual.filter((item) => item.text.trim()).map((item) => item.text),
    })
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit} noValidate>
      <div className={formStyles.body}>
        {tutorOptions && (
          <FormField label="Tutor" htmlFor={TUTOR_ID} error={fieldErrors.tutor}>
            <Select
              id={TUTOR_ID}
              options={tutorOptions.map((item) => ({ value: item.tutorId, label: item.nama }))}
              value={selectedTutorId}
              onChange={(value) => {
                setSelectedTutorId(value)
                clearFieldError('tutor')
              }}
              placeholder="Pilih tutor"
              invalid={Boolean(fieldErrors.tutor)}
              aria-describedby={fieldErrors.tutor ? fieldErrorId(TUTOR_ID) : undefined}
            />
          </FormField>
        )}

        <FormField label="Materi" htmlFor={MATERI_ID} error={fieldErrors.materi}>
          <Select
            id={MATERI_ID}
            options={materi.map((item) => ({ value: item.id, label: item.topik }))}
            value={materiId}
            onChange={(value) => {
              setMateriId(value)
              clearFieldError('materi')
            }}
            placeholder={materi.length ? 'Pilih materi' : 'Belum ada materi untuk pertemuan ini.'}
            invalid={Boolean(fieldErrors.materi)}
            aria-describedby={fieldErrors.materi ? fieldErrorId(MATERI_ID) : undefined}
          />
        </FormField>

        <KomponenManualFields
          items={manual}
          autoFocusId={autoFocusId}
          invalid={invalid}
          describedBy={invalid ? ERROR_ID : undefined}
          onChange={(id, text) => {
            setManual((prev) => prev.map((item) => (item.id === id ? { ...item, text } : item)))
            clearFieldError('komponen')
          }}
          onAdd={() => {
            const item = newItem()
            setManual((prev) => [...prev, item])
            setAutoFocusId(item.id)
          }}
          onRemove={(id) => setManual((prev) => prev.filter((item) => item.id !== id))}
        />

        {fieldErrors.komponen && (
          <p id={ERROR_ID} className={optionStyles.error} role="alert">
            {fieldErrors.komponen}
          </p>
        )}
      </div>

      <footer className={formStyles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Batal
        </Button>
        <Button type="submit" loading={saving}>
          {saving ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}
