import { useState } from 'react'
import { Plus } from 'lucide-react'
import { ConfirmDialog, FilterDropdown, Pagination, SectionCard } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Modal } from '@/shared/ui'
import { useActivateMapel, useDeleteMapel, useMapelPage } from '../hooks'
import { mapelStatusOptions } from '../labels'
import type { Mapel, MapelRef, MapelStatus } from '../types'
import { MapelForm } from './MapelForm'
import { MapelTable } from './MapelTable'
import styles from './MapelSection.module.css'

type FormState = { editing: Mapel | null } | null

const PAGE_SIZE = 5

type MapelSectionProps = {
  onOpenMateri: (mapel: Mapel) => void
  onOpenTutor: (mapel: Mapel) => void
}

export function MapelSection({ onOpenMateri, onOpenTutor }: MapelSectionProps) {
  const [statusFilter, setStatusFilter] = useState<MapelStatus>('aktif')
  const [page, setPage] = useState(1)
  const { mapel, total, isPending, errorMessage } = useMapelPage({
    status: statusFilter,
    page,
    pageSize: PAGE_SIZE,
  })
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  if (!isPending && !errorMessage && page > lastPage) setPage(lastPage)
  const [form, setForm] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<Mapel | null>(null)
  const [reactivating, setReactivating] = useState<MapelRef | null>(null)
  const closeForm = () => setForm(null)
  const closeDelete = () => setDeleting(null)
  const closeReactivate = () => setReactivating(null)

  const { remove, isPending: isDeleting } = useDeleteMapel({
    onSuccess: ({ mapel, softDelete }) => {
      closeDelete()
      if (softDelete) toast.info(`${mapel.nama} dinonaktifkan karena masih digunakan`)
      else toast.success(`${mapel.nama} berhasil dihapus`)
    },
    onError: toast.error,
  })

  const { activate, isPending: isActivating } = useActivateMapel({
    onSuccess: (mapel) => {
      if (reactivating) {
        closeReactivate()
        closeForm()
      }
      toast.success(`${mapel.nama} berhasil diaktifkan kembali`)
    },
    onError: toast.error,
  })

  const editing = form?.editing ?? null

  return (
    <SectionCard
      title="Mata Pelajaran"
      description="Daftar mata pelajaran yang tersedia di Bimbel.in."
      action={
        <div className={styles.actions}>
          <FilterDropdown
            label="Status"
            options={mapelStatusOptions}
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value)
              setPage(1)
            }}
          />
          <Button onClick={() => setForm({ editing: null })} disabled={isPending}>
            <Plus />
            Tambah Mapel
          </Button>
        </div>
      }
    >
      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <MapelTable
          items={mapel}
          offset={(page - 1) * PAGE_SIZE}
          isPending={isPending}
          onEdit={(item) => setForm({ editing: item })}
          onDelete={setDeleting}
          onActivate={activate}
          onOpenMateri={onOpenMateri}
          onOpenTutor={onOpenTutor}
        />
      )}

      {!errorMessage && total > 0 && (
        <div className={styles.footer}>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </div>
      )}

      <Modal
        open={form !== null}
        onClose={closeForm}
        title={editing ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}
        description={editing ? `Perbarui data ${editing.nama}.` : 'Isi data mata pelajaran baru.'}
      >
        <MapelForm
          key={editing?.id ?? 'new'}
          editing={editing}
          onCancel={closeForm}
          onSuccess={(item) => {
            closeForm()
            toast.success(editing ? `${item} berhasil diperbarui` : `${item} berhasil ditambahkan`)
          }}
          onError={toast.error}
          onInactive={setReactivating}
        />
      </Modal>

      <ConfirmDialog
        open={reactivating !== null}
        title={`Mapel ${reactivating?.nama ?? ''} sudah ada tapi nonaktif. Aktifkan kembali?`}
        confirmLabel="Aktifkan kembali"
        loading={isActivating}
        onConfirm={() => reactivating && activate(reactivating)}
        onClose={closeReactivate}
      />

      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus mata pelajaran ${deleting?.nama ?? ''}?`}
        description="Kalau mata pelajaran ini masih digunakan, mata pelajaran beserta semua materinya akan dinonaktifkan, bukan dihapus."
        confirmLabel="Hapus"
        tone="danger"
        loading={isDeleting}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </SectionCard>
  )
}
