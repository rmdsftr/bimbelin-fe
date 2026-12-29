import { useState, type FormEvent } from 'react'
import { Plus, Search } from 'lucide-react'
import { useMateriList, type Materi } from '@/modules/bahan-ajar'
import { fieldErrorId } from '@/shared/lib/form'
import { Badge, Button, Input, Skeleton } from '@/shared/ui'
import { useTambahMateriPertemuan } from '../hooks'
import { cariMateriMirip, cocokMateri, rapikanTopik, samaTopik } from '../materi-mirip'
import type { MateriBaruInput } from '../types'
import { MateriBaruFields } from './MateriBaruFields'
import formStyles from './TambahPertemuanForm.module.css'
import styles from './TambahMateriPertemuanForm.module.css'

type TambahMateriPertemuanFormProps = {
  pertemuanId: string
  mapel: string
  jenjangIds: string[]
  existingIds: string[]
  membuatBaru: boolean
  onMembuatBaruChange: (membuatBaru: boolean) => void
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const ERROR_ID = fieldErrorId('materi_pertemuan')
const TOPIK_MAX = 150

export function TambahMateriPertemuanForm({
  pertemuanId,
  mapel,
  jenjangIds,
  existingIds,
  membuatBaru,
  onMembuatBaruChange,
  onCancel,
  onSuccess,
  onError,
}: TambahMateriPertemuanFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending: saving } = useTambahMateriPertemuan(
    pertemuanId,
    existingIds,
    { onSuccess, onError },
  )
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [search, setSearch] = useState('')
  const [baru, setBaru] = useState<MateriBaruInput | null>(null)
  const [errorDariBaru, setErrorDariBaru] = useState(false)
  const { materi, isPending, errorMessage } = useMateriList({
    search: '',
    mapel,
    status: 'aktif',
    page: 1,
    pageSize: 100,
    all: true,
  })

  const jenjangSiswa = new Set(jenjangIds).size === 1 ? jenjangIds[0] : ''
  const terpasang = (item: Materi) => existingIds.includes(item.id)
  const available = materi.filter((item) => !terpasang(item))
  const keyword = rapikanTopik(search)
  const cocok = keyword ? materi.filter((item) => cocokMateri(item, keyword)) : available
  const mirip = keyword
    ? cariMateriMirip(
        materi.filter((item) => !cocok.includes(item)),
        keyword,
      )
    : []
  const bisaBuatBaru =
    keyword !== '' && !materi.some((item) => item.jenjangId === jenjangSiswa && samaTopik(item.topik, keyword))
  const dipilih = available.filter((item) => selected.has(item.id))
  const dipilihLain = dipilih.filter((item) => !cocok.includes(item) && !mirip.includes(item))
  const errorMateri = errorDariBaru === membuatBaru ? fieldErrors.materi : undefined

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    clearFieldError('materi')
  }

  const bukaBaru = () => {
    setBaru({ topik: keyword.slice(0, TOPIK_MAX), jenjangId: jenjangSiswa, deskripsi: '' })
    clearFieldError('topik')
    clearFieldError('jenjangId')
    onMembuatBaruChange(true)
  }

  const ubahBaru = (field: keyof MateriBaruInput, value: string) => {
    setBaru((prev) => prev && { ...prev, [field]: value })
    clearFieldError('topik')
    if (field === 'jenjangId') clearFieldError('jenjangId')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorDariBaru(membuatBaru)
    submit({ pilihan: dipilih.map((item) => item.id), baru: membuatBaru ? baru : null }, materi)
  }

  const renderList = (items: Materi[]) => (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id}>
          <label className={styles.option}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={terpasang(item) || selected.has(item.id)}
              disabled={terpasang(item)}
              onChange={() => toggle(item.id)}
            />
            <span className={styles.main}>
              <span className={styles.topik}>{item.topik}</span>
              {item.deskripsi && <span className={styles.deskripsi}>{item.deskripsi}</span>}
              <span className={styles.meta}>
                <Badge>{item.jenjang}</Badge>
                {terpasang(item) && <span className={styles.terpasang}>Sudah ada di pertemuan ini</span>}
              </span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  )

  return (
    <form className={formStyles.form} onSubmit={handleSubmit} noValidate>
      <div className={formStyles.body}>
        {baru && membuatBaru ? (
          <>
            <MateriBaruFields value={baru} onChange={ubahBaru} errors={fieldErrors} />
            {dipilih.length > 0 && (
              <p className={styles.catatan}>{dipilih.length} materi lain yang dicentang ikut disimpan.</p>
            )}
          </>
        ) : (
          <fieldset
            className={styles.fieldset}
            aria-label="Materi"
            aria-invalid={errorMateri ? true : undefined}
            aria-describedby={errorMateri ? ERROR_ID : undefined}
          >
            <Input
              type="search"
              prefix={<Search />}
              placeholder="Cari atau ketik topik baru…"
              aria-label="Cari atau ketik topik baru"
              autoFocus={baru !== null}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                clearFieldError('materi')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.preventDefault()
              }}
            />
            {isPending ? (
              <div className={styles.list} aria-busy="true">
                {Array.from({ length: 3 }, (_, i) => (
                  <Skeleton key={i} height={56} className={styles.skeleton} />
                ))}
              </div>
            ) : errorMessage ? (
              <p className={styles.empty}>{errorMessage}</p>
            ) : (
              <>
                {cocok.length > 0 && renderList(cocok)}
                {!keyword && available.length === 0 && (
                  <p className={styles.empty}>
                    {materi.length
                      ? `Semua materi ${mapel} sudah ditambahkan. Ketik topiknya di atas untuk membuat materi baru.`
                      : `Belum ada materi ${mapel}. Ketik topiknya di atas untuk membuat materi baru.`}
                  </p>
                )}
                {mirip.length > 0 && (
                  <div className={styles.kelompok}>
                    <p className={styles.kelompokTitle}>Mungkin maksudmu ini?</p>
                    {renderList(mirip)}
                  </div>
                )}
                {bisaBuatBaru && (
                  <button type="button" className={styles.tambah} onClick={bukaBaru}>
                    <Plus aria-hidden="true" />
                    <span className={styles.main}>
                      <span className={styles.topik}>
                        {mirip.length > 0 ? `Bukan, tambah "${keyword}"` : `Tambah "${keyword}"`}
                      </span>
                      <span className={styles.deskripsi}>
                        {cocok.length + mirip.length > 0
                          ? 'Dibuat sebagai materi baru'
                          : `Belum ada di bahan ajar ${mapel}`}
                      </span>
                    </span>
                  </button>
                )}
              </>
            )}
            {dipilihLain.length > 0 && (
              <div className={styles.kelompok}>
                <p className={styles.kelompokTitle}>Sudah dipilih</p>
                {renderList(dipilihLain)}
              </div>
            )}
          </fieldset>
        )}
        {errorMateri && (
          <p id={ERROR_ID} className={styles.error} role="alert">
            {errorMateri}
          </p>
        )}
      </div>

      <footer className={formStyles.footer}>
        <Button
          variant="outline"
          onClick={membuatBaru ? () => onMembuatBaruChange(false) : onCancel}
          disabled={saving}
        >
          {membuatBaru ? 'Kembali' : 'Batal'}
        </Button>
        <Button type="submit" loading={saving}>
          {saving ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}
