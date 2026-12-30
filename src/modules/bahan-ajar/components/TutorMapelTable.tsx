import { Trash2 } from 'lucide-react'
import ilustrasiKosong from '@/assets/empty4.png'
import { EmptyState } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { IconButton, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { TutorMapel } from '../types'
import styles from './DataTable.module.css'

type TutorMapelTableProps = {
  items: TutorMapel[]
  offset: number
  isPending: boolean
  onDelete: (mapel: TutorMapel) => void
}

const COLUMN_COUNT = 4

export function TutorMapelTable({ items, offset, isPending, onDelete }: TutorMapelTableProps) {
  return (
    <Table className={cx(styles.table, styles.mapel)}>
      <THead className={styles.head}>
        <Tr>
          <Th className={styles.noCell}>No.</Th>
          <Th>Nama Mapel</Th>
          <Th>Materi</Th>
          <Th className={styles.actionsCell}>Aksi</Th>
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
              <Td className={styles.actionsCell}>
                <Skeleton width={32} height={32} className={styles.alignEnd} />
              </Td>
            </Tr>
          ))
        ) : items.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              <EmptyState
                image={ilustrasiKosong}
                title="Belum ada mata pelajaran yang diampu"
                description="Pilih 'Tambah Mapel' atau ke menu Bahan Ajar untuk menambahkan mapel tutor"
              />
            </Td>
          </Tr>
        ) : (
          items.map((item, index) => (
            <Tr key={item.id} className={styles.row}>
              <Td className={styles.noCell}>{offset + index + 1}</Td>
              <Td className={styles.namaCell}>{item.nama}</Td>
              <Td className={styles.totalCell}>{item.totalMateri} materi</Td>
              <Td className={styles.actionsCell}>
                <IconButton
                  aria-label={`Hapus ${item.nama}`}
                  className={cx(styles.action, styles.danger)}
                  onClick={() => onDelete(item)}
                >
                  <Trash2 />
                </IconButton>
              </Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
