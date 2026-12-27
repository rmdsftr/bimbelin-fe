import { BookOpen, ChevronRight, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { EmptyState } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Button, IconButton, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { Mapel } from '../types'
import styles from './DataTable.module.css'

type MapelTableProps = {
  items: Mapel[]
  offset: number
  isPending: boolean
  filtered: boolean
  onEdit: (mapel: Mapel) => void
  onDelete: (mapel: Mapel) => void
  onActivate: (mapel: Mapel) => void
  onOpenMateri: (mapel: Mapel) => void
  onOpenTutor: (mapel: Mapel) => void
}

const COLUMN_COUNT = 5

export function MapelTable({
  items,
  offset,
  isPending,
  filtered,
  onEdit,
  onDelete,
  onActivate,
  onOpenMateri,
  onOpenTutor,
}: MapelTableProps) {
  return (
    <Table className={cx(styles.table, styles.mapel)}>
      <THead className={styles.head}>
        <Tr>
          <Th className={styles.noCell}>No.</Th>
          <Th>Nama Mapel</Th>
          <Th>Total Materi</Th>
          <Th>Total Tutor</Th>
          <Th className={styles.actionsCell}>Aksi</Th>
        </Tr>
      </THead>
      <TBody className={styles.body}>
        {isPending ? (
          Array.from({ length: 5 }, (_, i) => (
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
              <Td className={styles.tutorCell}>
                <Skeleton width={48} />
              </Td>
              <Td className={styles.actionsCell}>
                <Skeleton width={72} height={32} className={styles.alignEnd} />
              </Td>
            </Tr>
          ))
        ) : items.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              {filtered ? (
                'Belum ada data mata pelajaran'
              ) : (
                <EmptyState
                  icon={BookOpen}
                  title="Belum ada data mata pelajaran"
                  description="Pilih 'Tambah Mapel' untuk menambahkan data mata pelajaran"
                />
              )}
            </Td>
          </Tr>
        ) : (
          items.map((item, index) => (
            <Tr key={item.id} className={styles.row}>
              <Td className={styles.noCell}>{offset + index + 1}</Td>
              <Td className={styles.namaCell}>{item.nama}</Td>
              <Td className={styles.totalCell}>
                <button
                  type="button"
                  className={styles.materiLink}
                  aria-label={`Lihat ${item.totalMateri} materi ${item.nama}`}
                  onClick={() => onOpenMateri(item)}
                >
                  {item.totalMateri} materi
                  <ChevronRight aria-hidden="true" />
                </button>
              </Td>
              <Td className={styles.tutorCell}>
                <button
                  type="button"
                  className={styles.materiLink}
                  aria-label={`Lihat ${item.totalTutor} tutor ${item.nama}`}
                  onClick={() => onOpenTutor(item)}
                >
                  {item.totalTutor} tutor
                  <ChevronRight aria-hidden="true" />
                </button>
              </Td>
              <Td className={styles.actionsCell}>
                {item.status === 'nonaktif' ? (
                  <Button
                    variant="outline"
                    className={styles.activate}
                    aria-label={`Aktifkan kembali ${item.nama}`}
                    onClick={() => onActivate(item)}
                  >
                    <RotateCcw />
                    Aktifkan kembali
                  </Button>
                ) : (
                  <span className={styles.actions}>
                    <IconButton
                      aria-label={`Edit ${item.nama}`}
                      className={styles.action}
                      onClick={() => onEdit(item)}
                    >
                      <Pencil />
                    </IconButton>
                    <IconButton
                      aria-label={`Hapus ${item.nama}`}
                      className={cx(styles.action, styles.danger)}
                      onClick={() => onDelete(item)}
                    >
                      <Trash2 />
                    </IconButton>
                  </span>
                )}
              </Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
