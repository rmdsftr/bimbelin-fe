import { CircleCheck, GripVertical } from 'lucide-react'
import { useSortable } from '@/shared/hooks/useSortable'
import { cx } from '@/shared/lib/cx'
import type { MateriTujuan } from '../types'
import styles from './TujuanList.module.css'

type TujuanListProps = {
  items: MateriTujuan[]
  onReorder: (items: MateriTujuan[]) => void
}

export function TujuanList({ items, onReorder }: TujuanListProps) {
  const sortable = items.length > 1
  const { getRowProps, getHandleProps, isDragging } = useSortable(items, {
    getId: (item) => item.id,
    getLabel: (item) => item.deskripsi,
    onReorder,
  })

  return (
    <ol className={cx(styles.list, isDragging && styles.dragging)}>
      {items.map((item, index) => (
        <li key={item.id} className={styles.item} {...(sortable ? getRowProps(item, index) : {})}>
          {sortable && (
            <button type="button" className={styles.handle} {...getHandleProps(item, index)}>
              <GripVertical aria-hidden="true" />
            </button>
          )}
          <CircleCheck className={styles.check} aria-hidden="true" />
          <span className={styles.text}>{item.deskripsi}</span>
        </li>
      ))}
    </ol>
  )
}
