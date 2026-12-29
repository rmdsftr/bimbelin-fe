import { useState, type FormEvent } from 'react'
import { BookOpen, UserCheck, UserRound } from 'lucide-react'
import { useJenjangList, useMapelList, useTutorOptions } from '@/modules/bahan-ajar'
import { useSiswaOptions, useSiswaTarifJenjang, type Siswa } from '@/modules/siswa'
import { FormField } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, MultiCombobox, Select, Skeleton } from '@/shared/ui'
import { useCreatePertemuan, useJadwalPertemuanInput } from '../hooks'
import { formatBiaya, HONOR_KOSONG, parseHonor } from '../labels'
import type { CreatedPertemuan } from '../types'
import { JadwalPertemuanFields } from './JadwalPertemuanFields'
import styles from './TambahPertemuanForm.module.css'

type TutorOption = { id: string; nama: string }

type TambahPertemuanFormProps = {
  onCancel: () => void
  onSuccess: (message: string, created: CreatedPertemuan) => void
  onError: (message: string) => void
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function TambahPertemuanForm({ onCancel, onSuccess, onError }: TambahPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useCreatePertemuan({ onSuccess, onError })
  const [siswa, setSiswa] = useState<Siswa[]>([])
  const [search, setSearch] = useState('')
  const [mapelId, setMapelId] = useState('')
  const [tutorSelected, setTutorSelected] = useState<TutorOption[]>([])
  const [tutorSearch, setTutorSearch] = useState('')
  const [honor, setHonor] = useState<Record<string, string>>({})

  const { siswa: siswaOptions, isLoading: siswaLoading } = useSiswaOptions(search)
  const { siswa: siswaTarif, isPending: siswaTarifPending } = useSiswaTarifJenjang(siswa.map((item) => item.id))
  const { mapel: mapelList, isPending: mapelListPending } = useMapelList('aktif')
  const { jenjang: jenjangList } = useJenjangList()
  const { tutor, isLoading: tutorLoading } = useTutorOptions(mapelId)
  const {
    jadwal,
    durasiHint,
    change: changeJadwal,
    resetDurasi,
  } = useJadwalPertemuanInput(
    siswaTarifPending
      ? []
      : siswaTarif.map(({ jenjangId, jenjang }) => ({
          jenjangId,
          jenjang,
          defaultDurasi: jenjangList.find((item) => item.id === jenjangId)?.defaultDurasi ?? null,
        })),
  )

  const activeMapelIds = new Set(mapelList.map((item) => item.id))
  const mapelOptions = (siswaTarif[0]?.tarif ?? [])
    .filter(
      (item) =>
        activeMapelIds.has(item.mapelId) &&
        siswaTarif.every((entry) => entry.tarif.some((tarif) => tarif.mapelId === item.mapelId)),
    )
    .map((item) => ({ value: item.mapelId, label: item.mapel }))
  const mapelLoading = siswaTarifPending || mapelListPending
  const tutorKeyword = tutorSearch.trim().toLowerCase()
  const tutorOptions = tutor.filter((item) => item.nama.toLowerCase().includes(tutorKeyword))

  const tarifSiswa = siswa.map((item, index) => ({
    id: item.id,
    nama: item.nama,
    tarif: siswaTarif[index]?.tarif.find((tarif) => tarif.mapelId === mapelId)?.tarif ?? 0,
  }))
  const totalTarif = tarifSiswa.reduce((sum, item) => sum + item.tarif, 0)
  const totalHonor = tutorSelected.reduce((sum, item) => sum + Number(honor[item.id] ?? 0), 0)

  const resetTutor = () => {
    setTutorSelected([])
    setTutorSearch('')
    setHonor({})
    clearFieldError('honor')
  }

  const changeSiswa = (value: Siswa[]) => {
    setSiswa(value)
    setMapelId('')
    resetTutor()
    resetDurasi()
    clearFieldError('siswa')
    clearFieldError('durasi')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(
      {
        siswaIds: siswa.map((item) => item.id),
        mapelId,
        tutor: tutorSelected.map((item) => ({ tutorId: item.id, honor: honor[item.id] ?? '' })),
        ...jadwal,
      },
      totalTarif,
    )
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Siswa" htmlFor="siswa_pertemuan" error={fieldErrors.siswa}>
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
            emptyText="Siswa tidak ditemukan"
            invalid={Boolean(fieldErrors.siswa)}
            aria-describedby={describedBy('siswa_pertemuan', fieldErrors.siswa)}
          />
        </FormField>

        <FormField label="Mata Pelajaran" htmlFor="mapel_pertemuan" error={fieldErrors.mapelId}>
          {!siswa.length ? (
            <Input id="mapel_pertemuan" prefix={<BookOpen />} placeholder="Pilih siswa dulu" disabled readOnly />
          ) : mapelLoading ? (
            <Skeleton height="var(--control-height)" className={styles.controlSkeleton} />
          ) : (
            <Select
              id="mapel_pertemuan"
              prefix={<BookOpen />}
              options={mapelOptions}
              value={mapelId}
              onChange={(value) => {
                setMapelId(value)
                resetTutor()
                clearFieldError('mapelId')
              }}
              placeholder="Pilih mata pelajaran"
              searchable
              searchPlaceholder="Cari mata pelajaran…"
              emptyText={
                mapelOptions.length
                  ? 'Mata pelajaran tidak ditemukan'
                  : siswa.length > 1
                    ? 'Tidak ada mapel yang dimiliki semua siswa'
                    : 'Siswa belum punya tarif mapel'
              }
              invalid={Boolean(fieldErrors.mapelId)}
              aria-describedby={describedBy('mapel_pertemuan', fieldErrors.mapelId)}
            />
          )}
        </FormField>

        {mapelId && (
          <div className={styles.field}>
            <span className={styles.fieldLabel} id="tarif_pertemuan">
              Tarif per Sesi
            </span>
            <div className={styles.box} aria-labelledby="tarif_pertemuan" role="group">
              <ul className={styles.boxList}>
                {tarifSiswa.map((item) => (
                  <li key={item.id} className={styles.tarifRow}>
                    <span className={styles.boxNama}>{item.nama}</span>
                    <span className={styles.boxAmount}>{formatRupiah(item.tarif)}</span>
                  </li>
                ))}
              </ul>
              <div className={styles.boxTotal}>
                <span>Total tarif</span>
                <span className={styles.boxTotalAmount}>{formatRupiah(totalTarif)}</span>
              </div>
            </div>
          </div>
        )}

        <FormField label="Tutor" htmlFor="tutor_pertemuan" error={fieldErrors.tutor}>
          {!mapelId ? (
            <Input id="tutor_pertemuan" prefix={<UserCheck />} placeholder="Pilih mapel dulu" disabled readOnly />
          ) : (
            <MultiCombobox
              id="tutor_pertemuan"
              prefix={<UserCheck />}
              placeholder={tutorSelected.length ? 'Tambah tutor lain…' : 'Cari nama tutor…'}
              selected={tutorSelected}
              options={tutorOptions}
              getKey={(item) => item.id}
              getLabel={(item) => item.nama}
              onAdd={(item) => {
                setTutorSelected((prev) => [...prev, item])
                clearFieldError('tutor')
              }}
              onRemove={(item) => {
                setTutorSelected((prev) => prev.filter((selected) => selected.id !== item.id))
                setHonor((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== item.id)))
                clearFieldError('honor')
              }}
              search={tutorSearch}
              onSearchChange={setTutorSearch}
              loading={tutorLoading}
              loadingText="Memuat tutor…"
              emptyText={tutor.length ? 'Tutor tidak ditemukan' : 'Belum ada tutor untuk mapel ini'}
              invalid={Boolean(fieldErrors.tutor)}
              aria-describedby={describedBy('tutor_pertemuan', fieldErrors.tutor)}
            />
          )}
        </FormField>

        {tutorSelected.length > 0 && (
          <FormField
            label="Honor Tutor (opsional)"
            htmlFor={`honor_${tutorSelected[0].id}`}
            error={fieldErrors.honor}
            hint="Kosongkan kalau honornya belum ditentukan"
          >
            <div className={styles.box}>
              <ul className={styles.boxList}>
                {tutorSelected.map((item) => (
                  <li key={item.id} className={styles.honorNominalRow}>
                    <span className={styles.boxNama}>{item.nama}</span>
                    <Input
                      id={`honor_${item.id}`}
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
                      aria-describedby={
                        fieldErrors.honor
                          ? fieldErrorId(`honor_${tutorSelected[0].id}`)
                          : fieldHintId(`honor_${tutorSelected[0].id}`)
                      }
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
