import type { ReactNode } from 'react'
import { Pagination } from '@/shared/components'
import { Alert } from '@/shared/ui'
import type { Pertemuan } from '../types'
import { PertemuanCard, PertemuanCardSkeleton } from './PertemuanCard'
import styles from './PertemuanSection.module.css'

type PertemuanSectionProps = {
  title: string
  description: string
  action?: ReactNode
  items: Pertemuan[]
  search: string
  total: number
  page: number
  pageSize: number
  isPending: boolean
  errorMessage: string | null
  empty: ReactNode
  getHref?: (item: Pertemuan) => string
  onPageChange: (page: number) => void
}

export function PertemuanSection({
  title,
  description,
  action,
  items,
  search,
  total,
  page,
  pageSize,
  isPending,
  errorMessage,
  empty,
  getHref,
  onPageChange,
}: PertemuanSectionProps) {
  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.description}>{description}</p>
        </div>
        {action}
      </header>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={styles.grid}>
          {Array.from({ length: pageSize }, (_, i) => (
            <PertemuanCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>{empty}</div>
      ) : (
        <>
          <div className={styles.grid}>
            {items.map((item) => (
              <PertemuanCard key={item.id} pertemuan={item} search={search} href={getHref?.(item)} />
            ))}
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onPageChange={onPageChange} />
        </>
      )}
    </section>
  )
}
