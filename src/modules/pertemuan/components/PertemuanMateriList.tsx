import { useState } from 'react'
import { ChevronDown, CircleCheck, GripVertical, ListChecks, Plus, Trash2 } from 'lucide-react'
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
  materi: PertemuanMateri[]
}

export function PertemuanMateriList({ pertemuanId, mapel, materi }: PertemuanMateriListProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<PertemuanMateri | null>(null)
  const closeForm = () => setFormOpen(false)
  const closeDelete = () => setDeleting(null)

  const { reorder } = useReorderMateriPertemuan(pertemuanId, {
    onSuccess: () => toast.success('Urutan materi diperbarui'),
    onError: toast.error,
  })
  const { remove, isPending: removing } = useHapusMateriPertemuan(pertemuanId, materi, {
    onSuccess: (target) => {
      closeDelete()
      toast.success(`Materi ${target.topik} berhasil dihapus`)
    },
    onError: toast.error,
  })
  const sortable = materi.length > 1
  const { getRowProps, getHandleProps, isDragging } = useSortable(materi, {
    getId: (item) => item.id,
    getLabel: (item) => item.topik,
    onReorder: reorder,
  })

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <section className={styles.section} aria-labelledby="materi-pertemuan-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="materi-pertemuan-title" className={styles.title}>
            Materi
          </h2>
          <p className={styles.description}>Materi dan tujuan pembelajaran di pertemuan ini.</p>
        </div>
        <Button className={styles.addButton} onClick={() => setFormOpen(true)}>
          <Plus />
          Tambah Materi
        </Button>
      </header>

      {materi.length === 0 ? (
        <p className={styles.empty}>Belum ada materi untuk pertemuan ini.</p>
      ) : (
        <ul className={cx(styles.list, isDragging && styles.dragging)}>
          {materi.map((item, index) => {
            const open = expanded.has(item.id)
            const panelId = `materi-pertemuan-${item.id}-tujuan`
            return (
              <li key={item.id} className={styles.item} {...(sortable ? getRowProps(item, index) : {})}>
                <article className={cx(styles.card, open && styles.expanded)}>
                  <div className={styles.cardHeader}>
                    {sortable && (
                      <button type="button" className={styles.handle} {...getHandleProps(item, index)}>
                        <GripVertical aria-hidden="true" />
                      </button>
                    )}
                    <span className={styles.no} aria-label={`Urutan ${index + 1}`}>
                      {index + 1}
                    </span>
                    <button
                      type="button"
                      className={styles.toggle}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => toggle(item.id)}
                    >
                      <span className={styles.main}>
                        <span className={styles.topik}>{item.topik}</span>
                        {item.deskripsi && <span className={styles.deskripsi}>{item.deskripsi}</span>}
                        <span className={styles.count}>
                          <ListChecks aria-hidden="true" />
                          {item.tujuan.length} tujuan
                        </span>
                      </span>
                      <ChevronDown className={styles.chevron} aria-hidden="true" />
                    </button>
                    <IconButton
                      aria-label={`Hapus ${item.topik}`}
                      className={styles.action}
                      onClick={() => setDeleting(item)}
                    >
                      <Trash2 />
                    </IconButton>
                  </div>

                  {open && (
                    <div id={panelId} className={styles.body}>
                      <p className={styles.bodyTitle}>Tujuan Materi</p>
                      {item.tujuan.length === 0 ? (
                        <p className={styles.tujuanEmpty}>Tujuan materi pembelajaran belum ditambahkan</p>
                      ) : (
                        <ol className={styles.tujuan}>
                          {item.tujuan.map((tujuan) => (
                            <li key={tujuan.id} className={styles.tujuanItem}>
                              <CircleCheck className={styles.check} aria-hidden="true" />
                              <span>{tujuan.teks}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </article>
              </li>
            )
          })}
        </ul>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Tambah Materi"
        description={`Pilih materi dari bahan ajar ${mapel}.`}
      >
        <TambahMateriPertemuanForm
          pertemuanId={pertemuanId}
          mapel={mapel}
          existingIds={materi.map((item) => item.id)}
          onCancel={closeForm}
          onSuccess={() => {
            closeForm()
            toast.success('Materi berhasil ditambahkan')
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
