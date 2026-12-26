import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { ConfirmDialog, SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Button, IconButton, Modal, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useKeluarkanItemHonor } from '../hooks'
import { formatTanggalAngka } from '../labels'
import type { HonorDetail, HonorItem } from '../types'
import { TambahItemHonorForm } from './TambahItemHonorForm'
import styles from './ItemTagihanCard.module.css'

type ItemHonorCardProps = {
  honor: HonorDetail
  readOnly?: boolean
}

const LABEL_COL_SPAN = 4

export function ItemHonorCard({ honor, readOnly = false }: ItemHonorCardProps) {
  const editable = !readOnly && honor.status === 'draft'
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const [removing, setRemoving] = useState<HonorItem | null>(null)
  const closeRemove = () => setRemoving(null)
  const { keluarkan, isPending } = useKeluarkanItemHonor(honor.id, {
    onSuccess: (message) => {
      closeRemove()
      toast.success(message)
    },
    onError: toast.error,
  })

  return (
    <SectionCard
      title="Item Honor"
      action={
        editable && (
          <Button variant="outline-primary" className={styles.addButton} onClick={() => setFormOpen(true)}>
            <Plus />
            Tambah Pertemuan
          </Button>
        )
      }
    >
      <Table>
        <THead>
          <Tr>
            <Th>Mapel</Th>
            <Th>Tanggal</Th>
            <Th className={styles.num}>Honor</Th>
            <Th className={styles.num}>Honor Tambahan</Th>
            <Th className={styles.num}>Jumlah</Th>
            {editable && <Th className={styles.actionsCell}>Aksi</Th>}
          </Tr>
        </THead>
        <TBody>
          {honor.item.map((item) => (
            <Tr key={item.id}>
              <Td>{item.mapel}</Td>
              <Td>
                {formatTanggalAngka(item.tanggal)}, {item.jamMulai} – {item.jamSelesai}
              </Td>
              <Td className={styles.num}>{formatRupiah(item.honor)}</Td>
              <Td className={styles.num}>{formatRupiah(item.honorTambahan)}</Td>
              <Td className={styles.num}>{formatRupiah(item.jumlah)}</Td>
              {editable && (
                <Td className={styles.actionsCell}>
                  <IconButton
                    aria-label={`Keluarkan ${item.mapel} ${formatTanggal(item.tanggal)}`}
                    className={cx(styles.action, styles.danger)}
                    onClick={() => setRemoving(item)}
                  >
                    <Trash2 />
                  </IconButton>
                </Td>
              )}
            </Tr>
          ))}
        </TBody>
        <tfoot>
          <Tr className={styles.footRow}>
            <Td colSpan={LABEL_COL_SPAN}>Subtotal</Td>
            <Td className={styles.num}>{formatRupiah(honor.subtotal)}</Td>
            {editable && <Td />}
          </Tr>
          <Tr className={styles.footRow}>
            <Td colSpan={LABEL_COL_SPAN}>Penyesuaian</Td>
            <Td className={styles.num}>{formatRupiah(honor.penyesuaian)}</Td>
            {editable && <Td />}
          </Tr>
          <Tr className={styles.totalRow}>
            <Td colSpan={LABEL_COL_SPAN}>Total</Td>
            <Td className={styles.num}>{formatRupiah(honor.total)}</Td>
            {editable && <Td />}
          </Tr>
        </tfoot>
      </Table>

      <ConfirmDialog
        open={removing !== null}
        title="Keluarkan pertemuan dari honor?"
        description="Pertemuan akan kembali muncul di calon honor"
        confirmLabel="Keluarkan"
        tone="danger"
        loading={isPending}
        onConfirm={() => removing && keluarkan(removing.id)}
        onClose={closeRemove}
      />

      <Modal open={formOpen} onClose={closeForm} title="Tambah Pertemuan" description={honor.tutor.nama}>
        <TambahItemHonorForm
          honor={honor}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>
    </SectionCard>
  )
}
