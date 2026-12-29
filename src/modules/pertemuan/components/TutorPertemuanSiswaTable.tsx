import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { ConfirmDialog, SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { toast } from '@/shared/lib/toast'
import { Avatar, Badge, Button, IconButton, Modal, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useTutorHapusSiswaPertemuan } from '../hooks'
import { formatDurasiTambahan } from '../labels'
import type { TutorPertemuanSiswa } from '../types'
import { TutorTambahSiswaPertemuanForm } from './TutorTambahSiswaPertemuanForm'
import styles from './PertemuanTable.module.css'

type TutorPertemuanSiswaTableProps = {
  pertemuanId: string
  mapelId: string
  mapel: string
  siswa: TutorPertemuanSiswa[]
  editable: boolean
  sudahAbsensi: boolean
}

export function TutorPertemuanSiswaTable({
  pertemuanId,
  mapelId,
  mapel,
  siswa,
  editable,
  sudahAbsensi,
}: TutorPertemuanSiswaTableProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const [deleting, setDeleting] = useState<TutorPertemuanSiswa | null>(null)
  const closeDelete = () => setDeleting(null)
  const { remove, isPending: removing } = useTutorHapusSiswaPertemuan(pertemuanId, {
    onSuccess: (message) => {
      closeDelete()
      toast.success(message)
    },
    onError: toast.error,
  })

  return (
    <SectionCard
      title="Siswa"
      description="Kehadiran siswa di pertemuan ini."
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
            <Th className={styles.num}>Durasi Tambahan</Th>
            <Th>Catatan</Th>
            {editable && <Th className={styles.actionsCell}>Aksi</Th>}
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
              <Td className={styles.catatan}>{item.catatan || '-'}</Td>
              {editable && (
                <Td className={styles.actionsCell}>
                  <span className={styles.actions}>
                    <IconButton
                      aria-label={`Hapus ${item.nama}`}
                      className={cx(styles.action, styles.danger)}
                      onClick={() => setDeleting(item)}
                    >
                      <Trash2 />
                    </IconButton>
                  </span>
                </Td>
              )}
            </Tr>
          ))}
        </TBody>
      </Table>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Tambah Siswa"
        description={`Pilih siswa yang terdaftar di ${mapel}.`}
      >
        <TutorTambahSiswaPertemuanForm
          pertemuanId={pertemuanId}
          mapelId={mapelId}
          existingIds={siswa.map((item) => item.siswaId)}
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
