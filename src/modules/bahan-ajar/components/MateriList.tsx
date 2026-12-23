import { useState } from 'react'
import { GripVertical } from 'lucide-react'
import { useSortable } from '@/shared/hooks/useSortable'
import { cx } from '@/shared/lib/cx'
import { Skeleton } from '@/shared/ui'
import type { Materi, MateriTujuan } from '../types'
import { MateriCard } from './MateriCard'
import styles from './MateriList.module.css'

type MateriListProps = {
  items: Materi[]
  isPending: boolean
  sortable: boolean
  emptyText: string
  onEdit: (materi: Materi) => void
  onDelete: (materi: Materi) => void
  onReorderTujuan: (materi: Materi, tujuan: MateriTujuan[]) => void
  onReorder: (items: Materi[]) => void
}

export function MateriList({
  items,
  isPending,
  sortable,
  emptyText,
  onEdit,
  onDelete,
  onReorderTujuan,
  onReorder,
}: MateriListProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const { getRowProps, getHandleProps, isDragging } = useSortable(items, {
    getId: (item) => item.id,
    getLabel: (item) => item.topik,
    onReorder,
  })

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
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

  if (items.length === 0) return <p className={styles.empty}>{emptyText}</p>

  return (
    <ul className={cx(styles.list, isDragging && styles.dragging)}>
      {items.map((item, index) => (
        <li key={item.id} className={styles.item} {...(sortable ? getRowProps(item, index) : {})}>
          <MateriCard
            materi={item}
            expanded={expanded.has(item.id)}
            onToggle={() => toggle(item.id)}
            onEdit={() => onEdit(item)}
            onDelete={() => onDelete(item)}
            onReorderTujuan={(tujuan) => onReorderTujuan(item, tujuan)}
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
