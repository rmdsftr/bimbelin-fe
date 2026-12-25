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
  total: number
  page: number
  pageSize: number
  isPending: boolean
  errorMessage: string | null
  emptyText: string
  getHref?: (item: Pertemuan) => string
  onPageChange: (page: number) => void
}

export function PertemuanSection({
  title,
  description,
  action,
  items,
  total,
  page,
  pageSize,
  isPending,
  errorMessage,
  emptyText,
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
        <p className={styles.empty}>{emptyText}</p>
      ) : (
        <>
          <div className={styles.grid}>
            {items.map((item) => (
              <PertemuanCard key={item.id} pertemuan={item} href={getHref?.(item)} />
            ))}
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onPageChange={onPageChange} />
        </>
      )}
    </section>
  )
}
