import { useState } from 'react'
import { Plus } from 'lucide-react'
import { ConfirmDialog, SectionCard } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Modal } from '@/shared/ui'
import { useDeleteJenjang, useJenjangList, useReorderJenjang } from '../hooks'
import type { Jenjang } from '../types'
import { JenjangForm } from './JenjangForm'
import { JenjangTable } from './JenjangTable'

type FormState = { editing: Jenjang | null } | null

export function JenjangSection() {
  const { jenjang, isPending, errorMessage } = useJenjangList()
  const [form, setForm] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<Jenjang | null>(null)
  const closeForm = () => setForm(null)
  const closeDelete = () => setDeleting(null)

  const { reorder } = useReorderJenjang({
    onSuccess: (message) => toast.success(message),
    onError: toast.error,
  })

  const { remove, isPending: isDeleting } = useDeleteJenjang({
    onSuccess: (message) => {
      closeDelete()
      toast.success(message)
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
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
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
