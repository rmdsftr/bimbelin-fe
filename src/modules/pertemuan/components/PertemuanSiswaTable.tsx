import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { ConfirmDialog, SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Avatar, Badge, Button, IconButton, Modal, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useHapusSiswaPertemuan } from '../hooks'
import { formatDurasiTambahan } from '../labels'
import type { PertemuanSiswa } from '../types'
import { EditSiswaPertemuanForm } from './EditSiswaPertemuanForm'
import { TambahSiswaPertemuanForm } from './TambahSiswaPertemuanForm'
import styles from './PertemuanTable.module.css'

type PertemuanSiswaTableProps = {
  pertemuanId: string
  mapelId: string
  mapel: string
  siswa: PertemuanSiswa[]
  editable: boolean
  editableKeuangan: boolean
  sudahAbsensi: boolean
}

export function PertemuanSiswaTable({
  pertemuanId,
  mapelId,
  mapel,
  siswa,
  editable,
  editableKeuangan,
  sudahAbsensi,
}: PertemuanSiswaTableProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const [editing, setEditing] = useState<PertemuanSiswa | null>(null)
  const closeEdit = () => setEditing(null)
  const [deleting, setDeleting] = useState<PertemuanSiswa | null>(null)
  const closeDelete = () => setDeleting(null)
  const { remove, isPending: removing } = useHapusSiswaPertemuan(pertemuanId, {
    onSuccess: (message) => {
      closeDelete()
      toast.success(message)
    },
    onError: toast.error,
  })
  const totalTarif = siswa.reduce((sum, item) => sum + item.tarif, 0)
  const totalBiaya = siswa.reduce((sum, item) => sum + item.biayaTambahan, 0)

  return (
    <SectionCard
      title="Siswa"
      description="Kehadiran dan tarif siswa di pertemuan ini."
      action={
        editable &&
        !sudahAbsensi && (
          <Button onClick={() => setFormOpen(true)}>
            <Plus />
            Tambah Siswa
          </Button>
        )
      }
    >
      <Table>
        <THead>
          <Tr>
            <Th>Siswa</Th>
            <Th>Kehadiran</Th>
            <Th className={cx(styles.num, styles.judulPanjang)}>Durasi Tambahan</Th>
            <Th className={styles.num}>Tarif</Th>
            <Th className={cx(styles.num, styles.judulPanjang)}>Biaya Tambahan</Th>
            <Th className={styles.num}>Total</Th>
            <Th>Catatan</Th>
            {editableKeuangan && <Th className={styles.actionsCell}>Aksi</Th>}
          </Tr>
        </THead>
        <TBody>
          {siswa.map((item) => (
            <Tr key={item.id}>
              <Td>
                <span className={styles.person}>
                  <Avatar nama={item.nama} size="sm" />
                  {item.nama}
                </span>
              </Td>
              <Td>
                <Badge tone={item.hadir ? 'success' : 'danger'} dot>
                  {item.hadir ? 'Hadir' : 'Tidak hadir'}
                </Badge>
              </Td>
              <Td className={styles.num}>{formatDurasiTambahan(item.durasiTambahan)}</Td>
              <Td className={styles.num}>{formatRupiah(item.tarif)}</Td>
              <Td className={styles.num}>{formatRupiah(item.biayaTambahan)}</Td>
              <Td className={styles.num}>{formatRupiah(item.tarif + item.biayaTambahan)}</Td>
              <Td className={styles.catatan}>{item.catatan || '-'}</Td>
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
            <Td colSpan={3}>Total</Td>
            <Td className={styles.num}>{formatRupiah(totalTarif)}</Td>
            <Td className={styles.num}>{formatRupiah(totalBiaya)}</Td>
            <Td className={styles.num}>{formatRupiah(totalTarif + totalBiaya)}</Td>
            <Td />
            {editableKeuangan && <Td />}
          </Tr>
        </tfoot>
      </Table>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Tambah Siswa"
        description={`Pilih siswa yang punya tarif ${mapel}.`}
      >
        <TambahSiswaPertemuanForm
          pertemuanId={pertemuanId}
          mapelId={mapelId}
          mapel={mapel}
          existingIds={siswa.map((item) => item.siswaId)}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>

      <Modal open={editing !== null} onClose={closeEdit} title="Edit Siswa" description={editing?.nama}>
        {editing && (
          <EditSiswaPertemuanForm
            key={editing.id}
            pertemuanId={pertemuanId}
            siswa={editing}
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
        title={`Hapus siswa ${deleting?.nama ?? ''}?`}
        description="Siswa akan dihapus dari pertemuan ini."
        confirmLabel="Hapus"
        tone="danger"
        loading={removing}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </SectionCard>
  )
}
