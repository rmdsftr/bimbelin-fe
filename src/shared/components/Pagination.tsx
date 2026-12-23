import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import styles from './Pagination.module.css'

type PaginationProps = {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

type PageItem = number | 'gap-start' | 'gap-end'

function pageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1)

  const start = Math.max(2, Math.min(page - 1, pageCount - 4))
  const end = Math.min(pageCount - 1, Math.max(page + 1, 5))
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i)

  return [
    1,
    ...(start > 2 ? (['gap-start'] as const) : []),
    ...middle,
    ...(end < pageCount - 1 ? (['gap-end'] as const) : []),
    pageCount,
  ]
}

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <nav className={styles.pagination} aria-label="Paginasi">
      <p className={styles.summary}>
        Menampilkan <strong>{from}</strong>–<strong>{to}</strong> dari <strong>{total}</strong>
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.step}
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft />
          <span className={styles.stepLabel}>Sebelumnya</span>
        </button>

        {pageItems(page, pageCount).map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              className={cx(styles.page, item === page && styles.current)}
              onClick={() => onPageChange(item)}
              aria-current={item === page ? 'page' : undefined}
              aria-label={`Halaman ${item}`}
            >
              {item}
            </button>
          ) : (
            <span key={item} className={styles.gap} aria-hidden="true">
              …
            </span>
          ),
        )}

        <button
          type="button"
          className={styles.step}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Halaman berikutnya"
        >
          <span className={styles.stepLabel}>Berikutnya</span>
          <ChevronRight />
        </button>
      </div>
    </nav>
  )
}
