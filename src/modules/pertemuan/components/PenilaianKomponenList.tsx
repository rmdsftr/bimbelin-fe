import { GripVertical, Trash2 } from 'lucide-react'
import { useSortable } from '@/shared/hooks/useSortable'
import { cx } from '@/shared/lib/cx'
import { Badge, IconButton } from '@/shared/ui'
import type { PenilaianKomponen } from '../types'
import { NILAI_MAX } from '../validation'
import styles from './PertemuanPenilaian.module.css'

type PenilaianKomponenListProps = {
  komponen: PenilaianKomponen[]
  editable: boolean
  onReorder: (komponen: PenilaianKomponen[]) => void
  onDelete: (komponen: PenilaianKomponen) => void
}

export function PenilaianKomponenList({ komponen, editable, onReorder, onDelete }: PenilaianKomponenListProps) {
  const sortable = editable && komponen.length > 1
  const { getRowProps, getHandleProps, isDragging } = useSortable(komponen, {
    getId: (item) => item.id,
    getLabel: (item) => item.komponen,
    onReorder,
  })

  return (
    <ol className={cx(styles.komponenList, isDragging && styles.dragging)}>
      {komponen.map((item, index) => (
        <li key={item.id} className={styles.komponen} {...(sortable ? getRowProps(item, index) : {})}>
          {sortable && (
            <button type="button" className={styles.handle} {...getHandleProps(item, index)}>
              <GripVertical aria-hidden="true" />
            </button>
          )}
          <span className={styles.urutan} aria-label={`Komponen ${index + 1}`}>
            {index + 1}
          </span>
          <span className={styles.komponenMain}>
            <span className={styles.komponenBaris}>
              <span className={styles.komponenTeks}>{item.komponen}</span>
              <Badge>{item.topikMateri}</Badge>
            </span>
            {(item.capaianSiswa || item.nilai) && (
              <span className={styles.hasil}>
                {item.nilai && (
                  <Badge tone="primary">
                    {item.nilai}/{NILAI_MAX}
                  </Badge>
                )}
                {item.capaianSiswa && <span className={styles.capaian}>{item.capaianSiswa}</span>}
              </span>
            )}
          </span>
          {editable && (
            <IconButton
              aria-label={`Hapus ${item.komponen}`}
              className={styles.action}
              onClick={() => onDelete(item)}
            >
              <Trash2 />
            </IconButton>
          )}
        </li>
      ))}
    </ol>
  )
}
