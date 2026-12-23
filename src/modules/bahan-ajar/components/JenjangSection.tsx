import { useState } from 'react'
import { Plus } from 'lucide-react'
import { ConfirmDialog, Pagination, SectionCard } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Modal } from '@/shared/ui'
import { useDeleteJenjang, useJenjangPage, useReorderJenjang } from '../hooks'
import type { Jenjang } from '../types'
import { JenjangForm } from './JenjangForm'
import { JenjangTable } from './JenjangTable'
import styles from './JenjangSection.module.css'

type FormState = { editing: Jenjang | null } | null

const PAGE_SIZE = 5

export function JenjangSection() {
  const [page, setPage] = useState(1)
  const pageParams = { page, pageSize: PAGE_SIZE }
  const { jenjang, total, isPending, errorMessage } = useJenjangPage(pageParams)
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  if (!isPending && !errorMessage && page > lastPage) setPage(lastPage)
  const [form, setForm] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<Jenjang | null>(null)
  const closeForm = () => setForm(null)
  const closeDelete = () => setDeleting(null)

  const { reorder } = useReorderJenjang(pageParams, {
    onSuccess: () => toast.success('Urutan jenjang diperbarui'),
    onError: toast.error,
  })

  const { remove, isPending: isDeleting } = useDeleteJenjang({
    onSuccess: (item) => {
      closeDelete()
      toast.success(`Jenjang ${item.jenjang} berhasil dihapus`)
    },
    onError: toast.error,
  })

  const editing = form?.editing ?? null

  return (
    <SectionCard
      title="Jenjang"
      description="Atur jenjang, tarif dan durasi default. Seret baris untuk mengubah urutan."
      action={
        <Button onClick={() => setForm({ editing: null })} disabled={isPending}>
          <Plus />
          Tambah Jenjang
        </Button>
      }
    >
      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <JenjangTable
          items={jenjang}
          isPending={isPending}
          onEdit={(item) => setForm({ editing: item })}
          onDelete={setDeleting}
          onReorder={reorder}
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
        title={editing ? 'Edit Jenjang' : 'Tambah Jenjang'}
        description={
          editing ? `Perbarui data jenjang ${editing.jenjang}.` : 'Isi data jenjang baru beserta tarif dan durasi default.'
        }
      >
        <JenjangForm
          key={editing?.id ?? 'new'}
          editing={editing}
          onCancel={closeForm}
          onSuccess={(item) => {
            closeForm()
            toast.success(
              editing ? `Jenjang ${item} berhasil diperbarui` : `Jenjang ${item} berhasil ditambahkan`,
            )
          }}
          onError={toast.error}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus jenjang ${deleting?.jenjang ?? ''}?`}
        description="Data jenjang yang dihapus tidak dapat dikembalikan."
        confirmLabel="Hapus"
        tone="danger"
        loading={isDeleting}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </SectionCard>
  )
}
