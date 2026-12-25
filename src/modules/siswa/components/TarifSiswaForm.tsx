import { useState, type FormEvent } from 'react'
import { BookOpen, GraduationCap, Presentation, Wallet } from 'lucide-react'
import { useJenjangList, useMapelList } from '@/modules/bahan-ajar'
import { FormField } from '@/shared/components'
import { formatThousands, parseDigits } from '@/shared/lib/format'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, Select, Skeleton, Textarea } from '@/shared/ui'
import { useSaveSiswaTarif } from '../hooks'
import type { SiswaTarif } from '../types'
import { CATATAN_TARIF_MAX } from '../validation'
import styles from './TarifSiswaForm.module.css'

type TarifSiswaFormProps = {
  siswaId: string
  jenjangId: string
  jenjang: string
  kelas: string
  editing: SiswaTarif | null
  takenMapelIds: string[]
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function TarifSiswaForm({
  siswaId,
  jenjangId,
  jenjang,
  kelas,
  editing,
  takenMapelIds,
  onCancel,
  onSuccess,
  onError,
}: TarifSiswaFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useSaveSiswaTarif(siswaId, editing, { onSuccess, onError })
  const { mapel: mapelList, isPending: mapelLoading } = useMapelList('aktif')
  const [mapelId, setMapelId] = useState(editing?.mapelId ?? '')
  const { jenjang: jenjangList } = useJenjangList()
  const [tarifInput, setTarif] = useState<string | null>(editing ? String(editing.tarif) : null)
  const defaultTarif = jenjangList.find((item) => item.id === jenjangId)?.defaultTarif ?? null
  const autoTarif = defaultTarif === null ? '' : String(Math.trunc(defaultTarif))
  const tarif = tarifInput ?? autoTarif
  const [catatan, setCatatan] = useState(editing?.catatan ?? '')
  const autoFilled = !editing && tarifInput === null && autoTarif !== ''

  const mapelOptions = mapelList
    .filter((item) => !takenMapelIds.includes(item.id))
    .map((item) => ({ value: item.id, label: item.nama }))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const mapel = editing?.mapel ?? mapelList.find((item) => item.id === mapelId)?.nama ?? ''
    submit({ jenjangId, mapelId, mapel, tarif, catatan })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <div className={styles.row}>
          <FormField label="Jenjang" htmlFor="jenjang_tarif">
            <Input id="jenjang_tarif" prefix={<GraduationCap />} value={jenjang || '-'} disabled readOnly />
          </FormField>
          <FormField label="Kelas" htmlFor="kelas_tarif">
            <Input id="kelas_tarif" prefix={<Presentation />} value={kelas || '-'} disabled readOnly />
          </FormField>
        </div>

        <FormField label="Mata Pelajaran" htmlFor="mapel_tarif" error={fieldErrors.mapelId}>
          {editing ? (
            <Input id="mapel_tarif" prefix={<BookOpen />} value={editing.mapel} disabled readOnly />
          ) : mapelLoading ? (
            <Skeleton height="var(--control-height)" className={styles.controlSkeleton} />
          ) : (
            <Select
              id="mapel_tarif"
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
              aria-describedby={describedBy('mapel_tarif', fieldErrors.mapelId)}
            />
          )}
        </FormField>

        <FormField
          label="Tarif per Sesi"
          htmlFor="tarif_sesi"
          error={fieldErrors.tarif}
          hint={autoFilled ? `Terisi otomatis dari tarif default jenjang ${jenjang}` : undefined}
        >
          <Input
            id="tarif_sesi"
            inputMode="numeric"
            prefix={
              <span className={styles.affixGroup}>
                <Wallet />
                <span className={styles.affixText}>Rp</span>
              </span>
            }
            placeholder="150.000"
            autoComplete="off"
            autoFocus={Boolean(editing)}
            value={formatThousands(tarif)}
            onChange={(e) => {
              setTarif(parseDigits(e.target.value))
              clearFieldError('tarif')
            }}
            aria-invalid={fieldErrors.tarif ? true : undefined}
            aria-describedby={
              fieldErrors.tarif ? fieldErrorId('tarif_sesi') : autoFilled ? fieldHintId('tarif_sesi') : undefined
            }
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_tarif" error={fieldErrors.catatan}>
          <Textarea
            id="catatan_tarif"
            placeholder="Contoh: Diskon saudara"
            maxLength={CATATAN_TARIF_MAX}
            value={catatan}
            onChange={(e) => {
              setCatatan(e.target.value)
              clearFieldError('catatan')
            }}
            aria-invalid={fieldErrors.catatan ? true : undefined}
            aria-describedby={describedBy('catatan_tarif', fieldErrors.catatan)}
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
