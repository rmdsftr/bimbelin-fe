import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { ConfirmDialog, SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Avatar, Button, IconButton, Modal, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useHapusTutorPertemuan } from '../hooks'
import type { PertemuanTutor } from '../types'
import { EditTutorPertemuanForm } from './EditTutorPertemuanForm'
import { TambahTutorPertemuanForm } from './TambahTutorPertemuanForm'
import styles from './PertemuanTable.module.css'

type PertemuanTutorTableProps = {
  pertemuanId: string
  mapelId: string
  totalPertemuan: number
  tutor: PertemuanTutor[]
  editable: boolean
  editableKeuangan: boolean
}

export function PertemuanTutorTable({
  pertemuanId,
  mapelId,
  totalPertemuan,
  tutor,
  editable,
  editableKeuangan,
}: PertemuanTutorTableProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const [editing, setEditing] = useState<PertemuanTutor | null>(null)
  const closeEdit = () => setEditing(null)
  const [deleting, setDeleting] = useState<PertemuanTutor | null>(null)
  const closeDelete = () => setDeleting(null)
  const { remove, isPending: removing } = useHapusTutorPertemuan(pertemuanId, {
    onSuccess: (message) => {
      closeDelete()
      toast.success(message)
    },
    onError: toast.error,
  })
  const sum = (pick: (item: PertemuanTutor) => number) => tutor.reduce((total, item) => total + pick(item), 0)

  return (
    <SectionCard
      title="Tutor"
      description="Honor tutor di pertemuan ini."
      action={
        editable && (
          <Button onClick={() => setFormOpen(true)}>
            <Plus />
            Tambah Tutor
          </Button>
        )
      }
    >
      <Table>
        <THead>
          <Tr>
            <Th>Tutor</Th>
            <Th className={styles.num}>Honor</Th>
            <Th className={styles.num}>Honor Tambahan</Th>
            <Th className={styles.num}>Total Honor</Th>
            {editableKeuangan && <Th className={styles.actionsCell}>Aksi</Th>}
          </Tr>
        </THead>
        <TBody>
          {tutor.map((item) => (
            <Tr key={item.id}>
              <Td>
                <span className={styles.person}>
                  <Avatar nama={item.nama} size="sm" />
                  {item.nama}
                </span>
              </Td>
              <Td className={styles.num}>{formatRupiah(item.honor)}</Td>
              <Td className={styles.num}>{formatRupiah(item.honorTambahan)}</Td>
              <Td className={styles.num}>{formatRupiah(item.totalHonor)}</Td>
              {editableKeuangan && (
                <Td className={styles.actionsCell}>
                  <span className={styles.actions}>
                    <IconButton aria-label={`Edit ${item.nama}`} className={styles.action} onClick={() => setEditing(item)}>
                      <Pencil />
                    </IconButton>
                    {editable && (
                      <IconButton
                        aria-label={`Hapus ${item.nama}`}
                        className={cx(styles.action, styles.danger)}
                        onClick={() => setDeleting(item)}
                      >
                        <Trash2 />
                      </IconButton>
                    )}
                  </span>
                </Td>
              )}
            </Tr>
          ))}
        </TBody>
        <tfoot>
          <Tr className={styles.total}>
            <Td>Total</Td>
            <Td className={styles.num}>{formatRupiah(sum((item) => item.honor))}</Td>
            <Td className={styles.num}>{formatRupiah(sum((item) => item.honorTambahan))}</Td>
            <Td className={styles.num}>{formatRupiah(sum((item) => item.totalHonor))}</Td>
            {editableKeuangan && <Td />}
          </Tr>
        </tfoot>
      </Table>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Tambah Tutor"
        description="Pilih tutor dan atur honornya."
      >
        <TambahTutorPertemuanForm
          pertemuanId={pertemuanId}
          mapelId={mapelId}
          totalPertemuan={totalPertemuan}
          existingIds={tutor.map((item) => item.tutorId)}
          bagiHasilTutor={sum((item) => item.totalHonor)}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>

      <Modal open={editing !== null} onClose={closeEdit} title="Edit Tutor" description={editing?.nama}>
        {editing && (
          <EditTutorPertemuanForm
            key={editing.id}
            pertemuanId={pertemuanId}
            tutor={editing}
            totalPertemuan={totalPertemuan}
            otherTotalHonor={sum((item) => (item.id === editing.id ? 0 : item.totalHonor))}
            onCancel={closeEdit}
            onSuccess={(message) => {
              closeEdit()
              toast.success(message)
            }}
            onError={toast.error}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus tutor ${deleting?.nama ?? ''}?`}
        description="Tutor akan dihapus dari pertemuan ini."
        confirmLabel="Hapus"
        tone="danger"
        loading={removing}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </SectionCard>
  )
}
