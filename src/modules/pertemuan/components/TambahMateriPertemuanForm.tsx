import { useState, type FormEvent } from 'react'
import { ListChecks, Search } from 'lucide-react'
import { useMateriList } from '@/modules/bahan-ajar'
import { fieldErrorId } from '@/shared/lib/form'
import { Badge, Button, Input, Skeleton } from '@/shared/ui'
import { useTambahMateriPertemuan } from '../hooks'
import formStyles from './TambahPertemuanForm.module.css'
import styles from './TambahMateriPertemuanForm.module.css'

type TambahMateriPertemuanFormProps = {
  pertemuanId: string
  mapel: string
  existingIds: string[]
  onCancel: () => void
  onSuccess: () => void
  onError: (message: string) => void
}

const ERROR_ID = fieldErrorId('materi_pertemuan')

export function TambahMateriPertemuanForm({
  pertemuanId,
  mapel,
  existingIds,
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
  const { materi, isPending } = useMateriList({
    search: '',
    mapel,
    status: 'aktif',
    page: 1,
    pageSize: 100,
    all: true,
  })

  const available = materi.filter((item) => !existingIds.includes(item.id))
  const keyword = search.trim().toLowerCase()
  const visible = available.filter((item) =>
    [item.topik, item.deskripsi, ...item.tujuan.map((tujuan) => tujuan.deskripsi)].some((text) =>
      text.toLowerCase().includes(keyword),
    ),
  )

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    clearFieldError()
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(available.filter((item) => selected.has(item.id)).map((item) => item.id))
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit} noValidate>
      <div className={formStyles.body}>
        <fieldset
          className={styles.fieldset}
          aria-label="Materi"
          aria-invalid={fieldErrors.materi ? true : undefined}
          aria-describedby={fieldErrors.materi ? ERROR_ID : undefined}
        >
          <Input
            type="search"
            prefix={<Search />}
            placeholder="Cari topik, deskripsi, atau tujuan materi…"
            aria-label="Cari materi"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {isPending ? (
            <div className={styles.list} aria-busy="true">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} height={56} className={styles.skeleton} />
              ))}
            </div>
          ) : available.length === 0 ? (
            <p className={styles.empty}>
              {materi.length ? `Semua materi ${mapel} sudah ditambahkan` : `Belum ada materi aktif untuk ${mapel}`}
            </p>
          ) : visible.length === 0 ? (
            <p className={styles.empty}>Materi tidak ditemukan</p>
          ) : (
            <ul className={styles.list}>
              {visible.map((item) => (
                <li key={item.id}>
                  <label className={styles.option}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={selected.has(item.id)}
                      onChange={() => toggle(item.id)}
                    />
                    <span className={styles.main}>
                      <span className={styles.topik}>{item.topik}</span>
                      {item.deskripsi && <span className={styles.deskripsi}>{item.deskripsi}</span>}
                      <span className={styles.meta}>
                        <Badge>{item.jenjang}</Badge>
                        <span className={styles.count}>
                          <ListChecks aria-hidden="true" />
                          {item.tujuan.length} tujuan
                        </span>
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {fieldErrors.materi && (
            <p id={ERROR_ID} className={styles.error} role="alert">
              {fieldErrors.materi}
            </p>
          )}
        </fieldset>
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
