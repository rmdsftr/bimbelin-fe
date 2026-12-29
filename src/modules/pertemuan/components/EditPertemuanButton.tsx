import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { toast } from '@/shared/lib/toast'
import { Button, Modal } from '@/shared/ui'
import type { JadwalPertemuan } from '../types'
import { EditPertemuanForm } from './EditPertemuanForm'
import styles from './EditPertemuanButton.module.css'

type EditPertemuanButtonProps = {
  pertemuan: JadwalPertemuan
  jadwalTerkunci: boolean
}

export function EditPertemuanButton({ pertemuan, jadwalTerkunci }: EditPertemuanButtonProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)

  return (
    <>
      <Button variant="outline" className={styles.button} onClick={() => setFormOpen(true)}>
        <Pencil />
        Edit
      </Button>
      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Edit Pertemuan"
        description={
          jadwalTerkunci
            ? 'Ubah lokasi dan catatan pertemuan ini.'
            : 'Ubah jadwal, lokasi, dan catatan pertemuan ini.'
        }
      >
        <EditPertemuanForm
          pertemuan={pertemuan}
          jadwalTerkunci={jadwalTerkunci}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>
    </>
  )
}
