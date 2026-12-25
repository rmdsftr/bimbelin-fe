import { useState, type FormEvent } from 'react'
import { UserRound } from 'lucide-react'
import { useSiswaOptions, useSiswaTarifJenjang, type Siswa } from '@/modules/siswa'
import { FormField } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, MultiCombobox } from '@/shared/ui'
import { useTambahSiswaPertemuan } from '../hooks'
import styles from './TambahPertemuanForm.module.css'

type TambahSiswaPertemuanFormProps = {
  pertemuanId: string
  mapelId: string
  mapel: string
  existingIds: string[]
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function TambahSiswaPertemuanForm({
  pertemuanId,
  mapelId,
  mapel,
  existingIds,
  onCancel,
  onSuccess,
  onError,
}: TambahSiswaPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useTambahSiswaPertemuan(
    pertemuanId,
    existingIds.length,
    { onSuccess, onError },
  )
  const [siswa, setSiswa] = useState<Siswa[]>([])
  const [search, setSearch] = useState('')

  const { siswa: siswaOptions, isLoading: siswaLoading } = useSiswaOptions(search)
  const candidates = siswaOptions.filter((item) => !existingIds.includes(item.id))
  const ids = [...new Set([...siswa, ...candidates].map((item) => item.id))]
  const { siswa: siswaTarif, isPending: tarifPending } = useSiswaTarifJenjang(ids)

  const tarifOf = (id: string) =>
    siswaTarif.find((entry) => entry.id === id)?.tarif.find((item) => item.mapelId === mapelId)?.tarif
  const options = candidates.filter((item) => tarifOf(item.id) !== undefined)
  const tarifSiswa = siswa.map((item) => ({ id: item.id, nama: item.nama, tarif: tarifOf(item.id) ?? 0 }))
  const totalTarif = tarifSiswa.reduce((sum, item) => sum + item.tarif, 0)

  const changeSiswa = (value: Siswa[]) => {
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
            options={options}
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
            loading={siswaLoading || (candidates.length > 0 && tarifPending)}
            loadingText="Memuat siswa…"
            emptyText={`Siswa dengan tarif ${mapel} tidak ditemukan`}
            invalid={Boolean(fieldErrors.siswa)}
            aria-describedby={fieldErrors.siswa ? fieldErrorId('siswa_tambahan') : undefined}
          />
        </FormField>

        {siswa.length > 0 && (
          <div className={styles.field}>
            <span className={styles.fieldLabel} id="tarif_siswa_tambahan">
              Tarif per Sesi
            </span>
            <div className={styles.box} aria-labelledby="tarif_siswa_tambahan" role="group">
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
