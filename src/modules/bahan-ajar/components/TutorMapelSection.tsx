import { useState } from 'react'
import { ConfirmDialog, Pagination } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Alert } from '@/shared/ui'
import { useRemoveTutorMapel, useTutorMapelList } from '../hooks'
import type { TutorMapel } from '../types'
import { TutorMapelTable } from './TutorMapelTable'
import styles from './TutorMapelSection.module.css'

const PAGE_SIZE = 5

type TutorMapelSectionProps = {
  tutorId: string
  tutorNama?: string
}

export function TutorMapelSection({ tutorId, tutorNama = '' }: TutorMapelSectionProps) {
  const [page, setPage] = useState(1)
  const [removing, setRemoving] = useState<TutorMapel | null>(null)
  const closeRemove = () => setRemoving(null)
  const { remove, isPending: isRemoving } = useRemoveTutorMapel({
    onSuccess: (message) => {
      closeRemove()
      toast.success(message)
    },
    onError: toast.error,
  })
  const { mapel, total, isPending, errorMessage } = useTutorMapelList(tutorId, { page, pageSize: PAGE_SIZE })
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  if (!isPending && !errorMessage && page > lastPage) setPage(lastPage)

  return (
    <div className={styles.card}>
      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <TutorMapelTable items={mapel} offset={(page - 1) * PAGE_SIZE} isPending={isPending} onDelete={setRemoving} />
      )}

      {!errorMessage && total > 0 && (
        <div className={styles.footer}>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={removing !== null}
        title={`Hapus ${tutorNama} dari tutor mapel ${removing?.nama ?? ''}?`}
        description="Tutor ini tidak lagi tercatat mengajar mata pelajaran tersebut."
        confirmLabel="Hapus"
        tone="danger"
        loading={isRemoving}
        onConfirm={() => removing && remove({ mapel: removing, tutor: { id: tutorId, nama: tutorNama } })}
        onClose={closeRemove}
      />
    </div>
  )
}
