import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { TutorMapel } from '../types'
import styles from './DataTable.module.css'

type TutorMapelTableProps = {
  items: TutorMapel[]
  offset: number
  isPending: boolean
  empty?: ReactNode
  onOpenMateri?: (mapel: TutorMapel) => void
}

const COLUMN_COUNT = 3

export function TutorMapelTable({
  items,
  offset,
  isPending,
  empty = 'Belum ada mata pelajaran yang diampu',
  onOpenMateri,
}: TutorMapelTableProps) {
  return (
    <Table className={cx(styles.table, styles.mapel)}>
      <THead className={styles.head}>
        <Tr>
          <Th className={styles.noCell}>No.</Th>
          <Th>Nama Mapel</Th>
          <Th>Materi</Th>
        </Tr>
      </THead>
      <TBody className={styles.body}>
        {isPending ? (
          Array.from({ length: 3 }, (_, i) => (
            <Tr key={i} className={styles.row}>
              <Td className={styles.noCell}>
                <Skeleton width={16} />
              </Td>
              <Td className={styles.namaCell}>
                <Skeleton width={140} />
              </Td>
              <Td className={styles.totalCell}>
                <Skeleton width={56} />
              </Td>
            </Tr>
          ))
        ) : items.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              {empty}
            </Td>
          </Tr>
        ) : (
          items.map((item, index) => (
            <Tr key={item.id} className={styles.row}>
              <Td className={styles.noCell}>{offset + index + 1}</Td>
              <Td className={styles.namaCell}>{item.nama}</Td>
              <Td className={styles.totalCell}>
                {onOpenMateri ? (
                  <button
                    type="button"
                    className={styles.materiLink}
                    aria-label={`Lihat ${item.totalMateri} materi ${item.nama}`}
                    onClick={() => onOpenMateri(item)}
                  >
                    {item.totalMateri} materi
                    <ChevronRight aria-hidden="true" />
                  </button>
                ) : (
                  `${item.totalMateri} materi`
                )}
              </Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
