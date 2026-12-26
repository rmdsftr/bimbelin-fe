import { useState } from 'react'
import { ChevronDown, Plus, StickyNote } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { toast } from '@/shared/lib/toast'
import { ConfirmDialog } from '@/shared/components'
import { Alert, Avatar, Button, Modal, Skeleton } from '@/shared/ui'
import { useHapusKomponenPenilaian, usePenilaianPertemuan, useReorderKomponenPenilaian } from '../hooks'
import type { PenilaianKomponen, PenilaianSiswa, PenilaianTutor, PertemuanMateri, PertemuanTutor } from '../types'
import { BuatKomponenPenilaianForm } from './BuatKomponenPenilaianForm'
import { PenilaianKomponenList } from './PenilaianKomponenList'
import styles from './PertemuanPenilaian.module.css'

type PertemuanPenilaianProps = {
  pertemuanId: string
  materi: PertemuanMateri[]
  tutorId: string | null
  tutorOptions?: PertemuanTutor[]
  editable: boolean
}

export function PertemuanPenilaian({ pertemuanId, materi, tutorId, tutorOptions, editable }: PertemuanPenilaianProps) {
  const canCreate = editable && (tutorId !== null || Boolean(tutorOptions?.length))
  const { siswa, isPending, errorMessage } = usePenilaianPertemuan(pertemuanId)
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set())
  const [adding, setAdding] = useState<PenilaianSiswa | null>(null)
  const closeAdding = () => setAdding(null)
  const [deleting, setDeleting] = useState<{ penilaian: PenilaianTutor; komponen: PenilaianKomponen } | null>(null)
  const closeDelete = () => setDeleting(null)
  const { reorder } = useReorderKomponenPenilaian(pertemuanId, {
    onSuccess: (message) => toast.success(message),
    onError: toast.error,
  })
  const { remove, isPending: removing } = useHapusKomponenPenilaian(pertemuanId, {
    onSuccess: (message) => {
      closeDelete()
      toast.success(message)
    },
    onError: toast.error,
  })

  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <section className={styles.section} aria-labelledby="penilaian-pertemuan-title">
      <div className={styles.heading}>
        <h2 id="penilaian-pertemuan-title" className={styles.title}>
          Penilaian
        </h2>
        <p className={styles.description}>Siswa yang mengikuti pertemuan ini.</p>
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={styles.list} aria-busy="true">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} height={66} className={styles.skeleton} />
          ))}
        </div>
      ) : siswa.length === 0 ? (
        <p className={styles.empty}>Belum ada siswa di pertemuan ini.</p>
      ) : (
        <ul className={styles.list}>
          {siswa.map((item) => {
            const open = !collapsed.has(item.pertemuanSiswaId)
            const panelId = `penilaian-${item.pertemuanSiswaId}-komponen`
            return (
              <li key={item.pertemuanSiswaId}>
                <article className={cx(styles.card, open && styles.expanded)}>
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggle(item.pertemuanSiswaId)}
                  >
                    <Avatar nama={item.nama} className={styles.avatar} />
                    <span className={styles.nama}>{item.nama}</span>
                    <ChevronDown className={styles.chevron} aria-hidden="true" />
                  </button>

                  {open && (
                    <div id={panelId} className={styles.body}>
                      <div className={styles.bodyHeader}>
                        <p className={styles.bodyTitle}>Komponen Penilaian</p>
                        {canCreate && (
                          <Button variant="outline-primary" className={styles.addButton} onClick={() => setAdding(item)}>
                            <Plus />
                            Buat Komponen Penilaian
                          </Button>
                        )}
                      </div>
                      {item.penilaian.length === 0 ? (
                        <p className={styles.komponenEmpty}>Belum ada komponen penilaian.</p>
                      ) : (
                        <div className={styles.penilaianList}>
                          {item.penilaian.map((penilaian) => {
                            const owned = tutorId !== null && penilaian.tutorId === tutorId
                            return (
                              <div key={penilaian.id} className={styles.penilaian}>
                                <div className={styles.penilaianHeader}>
                                  <div className={styles.penilai}>
                                    <span className={styles.namaTutor}>Oleh {penilaian.namaTutor}</span>
                                  </div>
                                  {penilaian.catatanTutor && (
                                    <p className={styles.catatan}>
                                      <StickyNote className={styles.catatanIcon} aria-label="Catatan tutor" />
                                      <span className={styles.catatanTeks}>{penilaian.catatanTutor}</span>
                                    </p>
                                  )}
                                </div>
                                <PenilaianKomponenList
                                  komponen={penilaian.komponen}
                                  editable={owned && editable}
                                  onReorder={(komponen) => reorder(penilaian.id, komponen)}
                                  onDelete={(komponen) => setDeleting({ penilaian, komponen })}
                                />
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={adding !== null} onClose={closeAdding} title="Buat Komponen Penilaian" description={adding?.nama}>
        {adding && canCreate && (
          <BuatKomponenPenilaianForm
            key={adding.pertemuanSiswaId}
            pertemuanId={pertemuanId}
            pertemuanSiswaId={adding.pertemuanSiswaId}
            tutorId={tutorId}
            tutorOptions={tutorOptions}
            materi={materi}
            onCancel={closeAdding}
            onSuccess={(message) => {
              closeAdding()
              toast.success(message)
            }}
            onError={toast.error}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Hapus komponen penilaian?"
        description="Siswa tidak akan dinilai berdasarkan komponen ini nanti"
        confirmLabel="Hapus"
        tone="danger"
        loading={removing}
        onConfirm={() => deleting && remove(deleting.penilaian, deleting.komponen)}
        onClose={closeDelete}
      />
    </section>
  )
}
