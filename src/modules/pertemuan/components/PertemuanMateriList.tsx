import { useState } from 'react'
import { GripVertical, Plus, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { useSortable } from '@/shared/hooks/useSortable'
import { cx } from '@/shared/lib/cx'
import { toast } from '@/shared/lib/toast'
import { Button, IconButton, Modal } from '@/shared/ui'
import { useHapusMateriPertemuan, useReorderMateriPertemuan } from '../hooks'
import type { PertemuanMateri } from '../types'
import { TambahMateriPertemuanForm } from './TambahMateriPertemuanForm'
import styles from './PertemuanMateriList.module.css'

type PertemuanMateriListProps = {
  pertemuanId: string
  mapel: string
  jenjangIds: string[]
  materi: PertemuanMateri[]
  editable: boolean
}

export function PertemuanMateriList({ pertemuanId, mapel, jenjangIds, materi, editable }: PertemuanMateriListProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [membuatBaru, setMembuatBaru] = useState(false)
  const [deleting, setDeleting] = useState<PertemuanMateri | null>(null)
  const closeForm = () => {
    setFormOpen(false)
    setMembuatBaru(false)
  }
  const closeDelete = () => setDeleting(null)

  const { reorder } = useReorderMateriPertemuan(pertemuanId, {
    onSuccess: (message) => toast.success(message),
    onError: toast.error,
  })
  const { remove, isPending: removing } = useHapusMateriPertemuan(pertemuanId, materi, {
    onSuccess: (message) => {
      closeDelete()
      toast.success(message)
    },
    onError: toast.error,
  })
  const sortable = editable && materi.length > 1
  const { getRowProps, getHandleProps, isDragging } = useSortable(materi, {
    getId: (item) => item.id,
    getLabel: (item) => item.topik,
    onReorder: reorder,
  })

  return (
    <section className={styles.section} aria-labelledby="materi-pertemuan-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="materi-pertemuan-title" className={styles.title}>
            Materi
          </h2>
          <p className={styles.description}>Materi pembelajaran di pertemuan ini.</p>
        </div>
        {editable && (
          <Button className={styles.addButton} onClick={() => setFormOpen(true)}>
            <Plus />
            Tambah Materi
          </Button>
        )}
      </header>

      {materi.length === 0 ? (
        <p className={styles.empty}>Belum ada materi untuk pertemuan ini.</p>
      ) : (
        <ul className={cx(styles.list, isDragging && styles.dragging)}>
          {materi.map((item, index) => (
            <li key={item.id} className={styles.item} {...(sortable ? getRowProps(item, index) : {})}>
              <article className={styles.card}>
                <div className={styles.cardHeader}>
                  {sortable && (
                    <button type="button" className={styles.handle} {...getHandleProps(item, index)}>
                      <GripVertical aria-hidden="true" />
                    </button>
                  )}
                  <span className={styles.no} aria-label={`Urutan ${index + 1}`}>
                    {index + 1}
                  </span>
                  <div className={styles.main}>
                    <span className={styles.topik}>{item.topik}</span>
                    {item.deskripsi && <span className={styles.deskripsi}>{item.deskripsi}</span>}
                  </div>
                  {editable && (
                    <IconButton
                      aria-label={`Hapus ${item.topik}`}
                      className={styles.action}
                      onClick={() => setDeleting(item)}
                    >
                      <Trash2 />
                    </IconButton>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        onBack={membuatBaru ? () => setMembuatBaru(false) : undefined}
        title={membuatBaru ? 'Materi Baru' : 'Tambah Materi'}
        description={
          membuatBaru ? `Masuk ke bahan ajar ${mapel} juga.` : `Pilih dari bahan ajar ${mapel} atau buat baru.`
        }
      >
        <TambahMateriPertemuanForm
          pertemuanId={pertemuanId}
          mapel={mapel}
          jenjangIds={jenjangIds}
          existingIds={materi.map((item) => item.id)}
          membuatBaru={membuatBaru}
          onMembuatBaruChange={setMembuatBaru}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus materi ${deleting?.topik ?? ''}?`}
        description="Materi akan dihapus dari pertemuan ini."
        confirmLabel="Hapus"
        tone="danger"
        loading={removing}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </section>
  )
}
