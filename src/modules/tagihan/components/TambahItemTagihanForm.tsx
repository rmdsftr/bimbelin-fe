import { useState, type FormEvent } from 'react'
import { formatTanggal } from '@/modules/pertemuan'
import { fieldErrorId } from '@/shared/lib/form'
import { formatRupiah } from '@/shared/lib/format'
import { Alert, Button, Skeleton } from '@/shared/ui'
import { useCalonPertemuanSiswa, useTambahItemTagihan } from '../hooks'
import type { TagihanDetail } from '../types'
import styles from './BuatTagihanForm.module.css'

type TambahItemTagihanFormProps = {
  tagihan: TagihanDetail
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const PERTEMUAN_ERROR_ID = fieldErrorId('pertemuan_tambah_tagihan')

export function TambahItemTagihanForm({ tagihan, onCancel, onSuccess, onError }: TambahItemTagihanFormProps) {
  const { pertemuan, isPending: loading, errorMessage } = useCalonPertemuanSiswa(tagihan.siswa.id, tagihan.siswa.nama)
  const { submit, fieldErrors, clearFieldError, isPending } = useTambahItemTagihan(tagihan.id, { onSuccess, onError })
  const [selected, setSelected] = useState<Set<string>>(() => new Set())

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    clearFieldError('pertemuan')
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit(pertemuan.filter((item) => selected.has(item.id)).map((item) => item.id))
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <fieldset
          className={styles.fieldset}
          aria-invalid={fieldErrors.pertemuan ? true : undefined}
          aria-describedby={fieldErrors.pertemuan ? PERTEMUAN_ERROR_ID : undefined}
        >
          <legend className={styles.legend}>Pertemuan</legend>
          {errorMessage ? (
            <Alert tone="danger">{errorMessage}</Alert>
          ) : loading ? (
            <div className={styles.list} aria-busy="true">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} height={66} className={styles.skeleton} />
              ))}
            </div>
          ) : pertemuan.length === 0 ? (
            <p className={styles.empty}>Belum ada pertemuan yang bisa ditambahkan.</p>
          ) : (
            <ul className={styles.list}>
              {pertemuan.map((item) => (
                <li key={item.id}>
                  <label className={styles.option}>
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={selected.has(item.id)}
                      onChange={() => toggle(item.id)}
                    />
                    <span className={styles.main}>
                      <span className={styles.mapel}>{item.mapel}</span>
                      <span className={styles.meta}>
                        {formatTanggal(item.tanggal)} · {item.jamMulai} – {item.jamSelesai}
                      </span>
                    </span>
                    <span className={styles.jumlah}>{formatRupiah(item.jumlah)}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {fieldErrors.pertemuan && (
            <p id={PERTEMUAN_ERROR_ID} className={styles.error}>
              <span className={styles.errorIcon} aria-hidden="true">
                ⚠️
              </span>
              {fieldErrors.pertemuan}
            </p>
          )}
        </fieldset>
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
