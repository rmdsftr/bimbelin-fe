import { useState, type ReactNode } from 'react'
import { Pagination, SectionCard } from '@/shared/components'
import { Alert } from '@/shared/ui'
import { useTutorMapelList } from '../hooks'
import type { TutorMapel } from '../types'
import { TutorMapelTable } from './TutorMapelTable'
import styles from './TutorMapelSection.module.css'

const PAGE_SIZE = 5

type TutorMapelSectionProps = {
  tutorId: string
  title?: string
  description?: string
  empty?: ReactNode
  onOpenMateri?: (mapel: TutorMapel) => void
}

export function TutorMapelSection({ tutorId, title, description, empty, onOpenMateri }: TutorMapelSectionProps) {
  const [page, setPage] = useState(1)
  const { mapel, total, isPending, errorMessage } = useTutorMapelList(tutorId, { page, pageSize: PAGE_SIZE })
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  if (!isPending && !errorMessage && page > lastPage) setPage(lastPage)

  const content = (
    <>
      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <TutorMapelTable
          items={mapel}
          offset={(page - 1) * PAGE_SIZE}
          isPending={isPending}
          empty={empty}
          onOpenMateri={onOpenMateri}
        />
      )}

      {!errorMessage && total > 0 && (
        <div className={styles.footer}>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </div>
      )}
    </>
  )

  return title ? (
    <SectionCard title={title} description={description}>
      {content}
    </SectionCard>
  ) : (
    <div className={styles.card}>{content}</div>
  )
}
