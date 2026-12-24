import { useState } from 'react'
import { BookOpen, Pencil, Plus, StickyNote, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Alert, Badge, IconButton, Modal, Skeleton } from '@/shared/ui'
import { useRemoveSiswaTarif, useSiswaTarif } from '../hooks'
import type { SiswaDetail, SiswaTarif } from '../types'
import { TarifSiswaForm } from './TarifSiswaForm'
import styles from './TarifSiswa.module.css'

type TarifSiswaProps = {
  siswaId: string
  siswa?: SiswaDetail
}

type FormState = { editing: SiswaTarif | null } | null

export function TarifSiswa({ siswaId, siswa }: TarifSiswaProps) {
  const { tarif, isPending, errorMessage } = useSiswaTarif(siswaId)
  const [form, setForm] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<SiswaTarif | null>(null)
  const closeForm = () => setForm(null)
  const closeDelete = () => setDeleting(null)
  const editing = form?.editing ?? null
  const { remove, isPending: removing } = useRemoveSiswaTarif(siswaId, {
    onSuccess: (item) => {
      closeDelete()
      toast.success(`Tarif ${item.mapel} berhasil dihapus`)
    },
    onError: toast.error,
  })


  return (
    <section className={styles.section} aria-labelledby="tarif-siswa-title">
      <header className={styles.heading}>
        <h2 id="tarif-siswa-title" className={styles.title}>
          Tarif Siswa
        </h2>
        <p className={styles.description}>Tarif per sesi untuk setiap mata pelajaran yang diambil.</p>
      </header>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={styles.grid}>
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className={styles.card} aria-hidden="true">
              <span className={styles.mapel}>
                <Skeleton width={32} height={32} className={styles.iconSkeleton} />
                <Skeleton width={120} height={14} />
              </span>
              <Skeleton width={140} height={20} />
            </div>
          ))}
        </div>
      ) : (
        <ul className={styles.grid}>
          {tarif.map((item) => (
            <li key={item.id} className={styles.card}>
              <div className={styles.header}>
                <span className={styles.mapel}>
                  <span className={styles.icon} aria-hidden="true">
                    <BookOpen />
                  </span>
                  <span className={styles.nama}>{item.mapel}</span>
                  <Badge>{item.jenjang}</Badge>
                </span>
                <span className={styles.actions}>
                  <IconButton
                    aria-label={`Edit tarif ${item.mapel}`}
                    className={styles.action}
                    onClick={() => setForm({ editing: item })}
                  >
                    <Pencil />
                  </IconButton>
                  <IconButton
                    aria-label={`Hapus tarif ${item.mapel}`}
                    className={cx(styles.action, styles.danger)}
                    onClick={() => setDeleting(item)}
                  >
                    <Trash2 />
                  </IconButton>
                </span>
              </div>
              <p className={styles.tarif}>
                <span className={styles.amount}>{formatRupiah(item.tarif)}</span>
                <span className={styles.unit}>/ sesi</span>
              </p>
              {item.catatan && (
                <div className={styles.catatan}>
                  <StickyNote className={styles.catatanIcon} aria-hidden="true" />
                  <p className={styles.catatanText}>{item.catatan}</p>
                </div>
              )}
            </li>
          ))}
          <li className={styles.addItem}>
            <button type="button" className={styles.addCard} onClick={() => setForm({ editing: null })}>
              <span className={styles.addIcon} aria-hidden="true">
                <Plus />
              </span>
              Tambah Tarif
            </button>
          </li>
        </ul>
      )}

      <Modal
        open={form !== null}
        onClose={closeForm}
        title={editing ? 'Edit Tarif' : 'Tambah Tarif'}
        description={editing ? `Perbarui tarif per sesi ${editing.mapel}.` : 'Pilih mata pelajaran dan isi tarif per sesinya.'}
      >
        <TarifSiswaForm
          key={editing?.mapelId ?? 'new'}
          siswaId={siswaId}
          jenjangId={siswa?.jenjangId ?? ''}
          jenjang={siswa?.jenjang ?? ''}
          kelas={siswa?.kelas ?? ''}
          editing={editing}
          takenMapelIds={tarif.filter((item) => item.jenjangId === siswa?.jenjangId).map((item) => item.mapelId)}
          onCancel={closeForm}
          onSuccess={(mapel) => {
            closeForm()
            toast.success(editing ? `Tarif ${mapel} berhasil diperbarui` : `Tarif ${mapel} berhasil ditambahkan`)
          }}
          onError={toast.error}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus tarif ${deleting?.mapel ?? ''}?`}
        confirmLabel="Hapus"
        tone="danger"
        loading={removing}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </section>
  )
}
