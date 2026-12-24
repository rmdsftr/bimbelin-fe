import { useState, type FormEvent } from 'react'
import { BookOpen, FileText, GraduationCap } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, Input, Select, Skeleton, Textarea } from '@/shared/ui'
import { useSaveMateri } from '../hooks'
import type { Jenjang, Mapel, Materi } from '../types'
import { tujuanInputId, type TujuanItem } from './tujuan'
import { TujuanFields } from './TujuanFields'
import styles from './ModalForm.module.css'

type MateriFormProps = {
  editing: Materi | null
  jenjangList: Jenjang[]
  jenjangLoading: boolean
  mapelLoading: boolean
  mapel: Mapel[]
  onCancel: () => void
  onSuccess: (topik: string) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

let tujuanSequence = 0
const newItem = (text = '', tujuanId?: string): TujuanItem => ({
  id: String(tujuanSequence++),
  text,
  tujuanId,
})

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
  const [tujuan, setTujuan] = useState<TujuanItem[]>(() =>
    editing?.tujuan.length
      ? editing.tujuan.map((item) => newItem(item.deskripsi, item.id))
      : [newItem()],
  )
  const [autoFocusId, setAutoFocusId] = useState<string | null>(null)

  const mapelOptions = mapel
    .filter((item) => item.status === 'aktif' || item.id === editing?.mapelId)
    .map((item) => ({ value: item.id, label: item.nama }))
  const jenjangOptions = jenjangList.map((item) => ({ value: item.jenjang, label: item.jenjang }))
  const tujuanFieldId = tujuanInputId(tujuan[0]?.id ?? '0')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const jenjangId = jenjangList.find((item) => item.jenjang === jenjang)?.id ?? null
    submit({
      topik,
      deskripsi,
      jenjang,
      jenjangId,
      mapelId,
      tujuan: tujuan.map((item) => ({ id: item.tujuanId, deskripsi: item.text })),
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

        <FormField label="Tujuan Materi (opsional)" htmlFor={tujuanFieldId} error={fieldErrors.tujuan}>
          <TujuanFields
            items={tujuan}
            autoFocusId={autoFocusId}
            invalid={Boolean(fieldErrors.tujuan)}
            describedBy={describedBy(tujuanFieldId, fieldErrors.tujuan)}
            onChange={(id, text) => {
              setTujuan((prev) => prev.map((item) => (item.id === id ? { ...item, text } : item)))
              clearFieldError('tujuan')
            }}
            onAdd={() => {
              const item = newItem()
              setTujuan((prev) => [...prev, item])
              setAutoFocusId(item.id)
            }}
            onRemove={(id) => setTujuan((prev) => prev.filter((item) => item.id !== id))}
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
