import { useState } from 'react'
import { Pagination } from '@/shared/components'
import { Alert } from '@/shared/ui'
import { useTutorMapelList } from '../hooks'
import { TutorMapelTable } from './TutorMapelTable'
import styles from './TutorMapelSection.module.css'

const PAGE_SIZE = 5

export function TutorMapelSection({ tutorId }: { tutorId: string }) {
  const [page, setPage] = useState(1)
  const { mapel, total, isPending, errorMessage } = useTutorMapelList(tutorId, { page, pageSize: PAGE_SIZE })
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  if (!isPending && !errorMessage && page > lastPage) setPage(lastPage)

  return (
    <div className={styles.card}>
      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <TutorMapelTable items={mapel} offset={(page - 1) * PAGE_SIZE} isPending={isPending} />
      )}

      {!errorMessage && total > 0 && (
        <div className={styles.footer}>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </div>
      )}
    </div>
  )
}
