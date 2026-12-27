import type { ReactNode } from 'react'
import { GripVertical } from 'lucide-react'
import { useSortable } from '@/shared/hooks/useSortable'
import { cx } from '@/shared/lib/cx'
import { Skeleton } from '@/shared/ui'
import type { Materi } from '../types'
import { MateriCard } from './MateriCard'
import styles from './MateriList.module.css'

type MateriListProps = {
  items: Materi[]
  isPending: boolean
  sortable: boolean
  empty: ReactNode
  onEdit: (materi: Materi) => void
  onDelete: (materi: Materi) => void
  onReorder: (items: Materi[]) => void
}

export function MateriList({
  items,
  isPending,
  sortable,
  empty,
  onEdit,
  onDelete,
  onReorder,
}: MateriListProps) {
  const { getRowProps, getHandleProps, isDragging } = useSortable(items, {
    getId: (item) => item.id,
    getLabel: (item) => item.topik,
    onReorder,
  })

  if (isPending) {
    return (
      <ul className={styles.list} aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <li key={i} className={styles.item}>
            <div className={styles.skeleton}>
              <Skeleton width={28} height={28} />
              <div className={styles.skeletonLines}>
                <Skeleton width="40%" height={14} />
                <Skeleton width="70%" />
                <Skeleton width={180} height={22} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  if (items.length === 0) return <div className={styles.empty}>{empty}</div>

  return (
    <ul className={cx(styles.list, isDragging && styles.dragging)}>
      {items.map((item, index) => (
        <li key={item.id} className={styles.item} {...(sortable ? getRowProps(item, index) : {})}>
          <MateriCard
            materi={item}
            onEdit={() => onEdit(item)}
            onDelete={() => onDelete(item)}
            handle={
              sortable && (
                <button type="button" className={styles.handle} {...getHandleProps(item, index)}>
                  <GripVertical aria-hidden="true" />
                </button>
              )
            }
          />
        </li>
      ))}
    </ul>
  )
}
