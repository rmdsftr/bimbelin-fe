import { useState, type FormEvent } from 'react'
import { BookOpen, FileText, GraduationCap } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, Input, Select, Skeleton, Textarea } from '@/shared/ui'
import { useSaveMateri } from '../hooks'
import type { Jenjang, Mapel, Materi } from '../types'
import styles from './ModalForm.module.css'

type MateriFormProps = {
  editing: Materi | null
  jenjangList: Jenjang[]
  jenjangLoading: boolean
  mapelLoading: boolean
  mapel: Pick<Mapel, 'id' | 'nama' | 'status'>[]
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function MateriForm({
  editing,
  jenjangList,
  jenjangLoading,
  mapelLoading,
  mapel,
  onCancel,
  onSuccess,
  onError,
}: MateriFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useSaveMateri(editing, {
    onSuccess,
    onError,
  })
  const [topik, setTopik] = useState(editing?.topik ?? '')
  const [deskripsi, setDeskripsi] = useState(editing?.deskripsi ?? '')
  const [jenjang, setJenjang] = useState<string | null>(editing?.jenjang ?? null)
  const [mapelId, setMapelId] = useState(editing?.mapelId ?? '')

  const mapelOptions = mapel
    .filter((item) => item.status === 'aktif' || item.id === editing?.mapelId)
    .map((item) => ({ value: item.id, label: item.nama }))
  const jenjangOptions = jenjangList.map((item) => ({ value: item.jenjang, label: item.jenjang }))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const jenjangId = jenjangList.find((item) => item.jenjang === jenjang)?.id ?? null
    submit({
      topik,
      deskripsi,
      jenjang,
      jenjangId,
      mapelId,
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        {!editing && (
          <FormField label="Mata Pelajaran" htmlFor="mapel_materi" error={fieldErrors.mapelId}>
            {mapelLoading ? (
              <Skeleton height="var(--control-height)" className={styles.controlSkeleton} />
            ) : (
              <Select
                id="mapel_materi"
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
                aria-describedby={describedBy('mapel_materi', fieldErrors.mapelId)}
              />
            )}
          </FormField>
        )}

        <FormField label="Topik" htmlFor="topik_materi" error={fieldErrors.topik}>
          <Input
            id="topik_materi"
            prefix={<FileText />}
            placeholder="Contoh: Aljabar Linear"
            autoComplete="off"
            autoFocus
            maxLength={150}
            value={topik}
            onChange={(e) => {
              setTopik(e.target.value)
              clearFieldError('topik')
            }}
            aria-invalid={fieldErrors.topik ? true : undefined}
            aria-describedby={describedBy('topik_materi', fieldErrors.topik)}
          />
        </FormField>

        <FormField label="Deskripsi (opsional)" htmlFor="deskripsi_materi">
          <Textarea
            id="deskripsi_materi"
            placeholder="Ringkasan singkat isi materi"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
          />
        </FormField>

        {!editing && (
          <FormField label="Jenjang" htmlFor="jenjang_materi" error={fieldErrors.jenjang}>
            {jenjangLoading ? (
              <Skeleton height="var(--control-height)" className={styles.controlSkeleton} />
            ) : (
              <Select
                id="jenjang_materi"
                prefix={<GraduationCap />}
                options={jenjangOptions}
                value={jenjang ?? ''}
                onChange={(value) => {
                  setJenjang(value)
                  clearFieldError('jenjang')
                }}
                placeholder={jenjangOptions.length ? 'Pilih jenjang' : 'Belum ada jenjang'}
                searchable
                searchPlaceholder="Cari jenjang…"
                emptyText="Jenjang tidak ditemukan"
                invalid={Boolean(fieldErrors.jenjang)}
                aria-describedby={describedBy('jenjang_materi', fieldErrors.jenjang)}
              />
            )}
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
