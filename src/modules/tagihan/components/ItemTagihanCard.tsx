import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { ConfirmDialog, SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Button, IconButton, Modal, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useKeluarkanItemTagihan } from '../hooks'
import { formatTanggalAngka } from '../labels'
import type { TagihanDetail, TagihanItem } from '../types'
import { TambahItemTagihanForm } from './TambahItemTagihanForm'
import styles from './ItemTagihanCard.module.css'

type ItemTagihanCardProps = {
  tagihan: TagihanDetail
}

export function ItemTagihanCard({ tagihan }: ItemTagihanCardProps) {
  const editable = tagihan.status === 'draft'
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const [removing, setRemoving] = useState<TagihanItem | null>(null)
  const closeRemove = () => setRemoving(null)
  const { keluarkan, isPending } = useKeluarkanItemTagihan(tagihan.id, {
    onSuccess: (message) => {
      closeRemove()
      toast.success(message)
    },
    onError: toast.error,
  })
  const labelColSpan = 4

  return (
    <SectionCard
      title="Item Tagihan"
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
            <Th className={styles.num}>Tarif</Th>
            <Th className={styles.num}>Biaya Tambahan</Th>
            <Th className={styles.num}>Jumlah</Th>
            {editable && <Th className={styles.actionsCell}>Aksi</Th>}
          </Tr>
        </THead>
        <TBody>
          {tagihan.item.map((item) => (
            <Tr key={item.id}>
              <Td>{item.mapel}</Td>
              <Td>
                {formatTanggalAngka(item.tanggal)}, {item.jamMulai} – {item.jamSelesai}
              </Td>
              <Td className={styles.num}>{formatRupiah(item.tarif)}</Td>
              <Td className={styles.num}>{formatRupiah(item.biayaTambahan)}</Td>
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
            <Td colSpan={labelColSpan}>Subtotal</Td>
            <Td className={styles.num}>{formatRupiah(tagihan.subtotal)}</Td>
            {editable && <Td />}
          </Tr>
          <Tr className={styles.footRow}>
            <Td colSpan={labelColSpan}>Diskon</Td>
            <Td className={styles.num}>{formatRupiah(tagihan.diskon)}</Td>
            {editable && <Td />}
          </Tr>
          <Tr className={styles.totalRow}>
            <Td colSpan={labelColSpan}>Total</Td>
            <Td className={styles.num}>{formatRupiah(tagihan.total)}</Td>
            {editable && <Td />}
          </Tr>
        </tfoot>
      </Table>

      <ConfirmDialog
        open={removing !== null}
        title="Keluarkan pertemuan dari tagihan?"
        description="Pertemuan akan kembali muncul di calon tagihan"
        confirmLabel="Keluarkan"
        tone="danger"
        loading={isPending}
        onConfirm={() => removing && keluarkan(removing.id)}
        onClose={closeRemove}
      />

      <Modal open={formOpen} onClose={closeForm} title="Tambah Pertemuan" description={tagihan.siswa.nama}>
        <TambahItemTagihanForm
          tagihan={tagihan}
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
