import { useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from '@/shared/lib/toast'
import { Button, Modal } from '@/shared/ui'
import { useMapelList } from '../hooks'
import { TutorMapelForm } from './TutorMapelForm'
import styles from './TutorSection.module.css'

type TambahMapelTutorButtonProps = {
  tutorId: string
  tutorNama?: string
}

export function TambahMapelTutorButton({ tutorId, tutorNama }: TambahMapelTutorButtonProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const { mapel, isPending } = useMapelList()

  return (
    <>
      <Button className={styles.addButton} onClick={() => setFormOpen(true)}>
        <Plus />
        Tambah Mapel
      </Button>

      <Modal open={formOpen} onClose={closeForm} title="Tambah Mapel" description={tutorNama}>
        <TutorMapelForm
          tutorId={tutorId}
          mapel={mapel}
          mapelLoading={isPending}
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
