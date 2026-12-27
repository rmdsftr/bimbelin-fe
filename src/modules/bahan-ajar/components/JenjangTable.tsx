import { GripVertical, Layers, Pencil, Trash2 } from 'lucide-react'
import { EmptyState } from '@/shared/components'
import { useSortable } from '@/shared/hooks/useSortable'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { Badge, IconButton, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { jenjangTone } from '../labels'
import type { Jenjang } from '../types'
import styles from './DataTable.module.css'

type JenjangTableProps = {
  items: Jenjang[]
  isPending: boolean
  onEdit: (jenjang: Jenjang) => void
  onDelete: (jenjang: Jenjang) => void
  onReorder: (items: Jenjang[]) => void
}

const COLUMN_COUNT = 7

const formatKelas = ({ kelasMin, kelasMax }: Jenjang) => {
  if (kelasMin === null || kelasMax === null) return '-'
  return kelasMin === kelasMax ? String(kelasMin) : `${kelasMin}–${kelasMax}`
}

export function JenjangTable({ items, isPending, onEdit, onDelete, onReorder }: JenjangTableProps) {
  const { getRowProps, getHandleProps, isDragging } = useSortable(items, {
    getId: (item) => item.id,
    getLabel: (item) => `jenjang ${item.jenjang}`,
    onReorder,
  })

  return (
    <Table className={cx(styles.table, styles.jenjang, isDragging && styles.dragging)}>
      <THead className={styles.head}>
        <Tr>
          <Th className={styles.handleCell}>
            <span className={styles.srOnly}>Ubah urutan</span>
          </Th>
          <Th className={styles.noCell}>No.</Th>
          <Th>Jenjang</Th>
          <Th>Default Tarif</Th>
          <Th>Default Durasi</Th>
          <Th>Kelas</Th>
          <Th className={styles.actionsCell}>Aksi</Th>
        </Tr>
      </THead>
      <TBody className={styles.body}>
        {isPending ? (
          Array.from({ length: 5 }, (_, i) => (
            <Tr key={i} className={styles.row}>
              <Td className={styles.handleCell}>
                <Skeleton width={16} height={16} />
              </Td>
              <Td className={styles.noCell}>
                <Skeleton width={16} />
              </Td>
              <Td className={styles.levelCell}>
                <Skeleton width={44} height={22} />
              </Td>
              <Td className={styles.tarifCell}>
                <Skeleton width={80} />
              </Td>
              <Td className={styles.durasiCell}>
                <Skeleton width={64} />
              </Td>
              <Td className={styles.kelasCell}>
                <Skeleton width={40} />
              </Td>
              <Td className={styles.actionsCell}>
                <Skeleton width={72} height={32} className={styles.alignEnd} />
              </Td>
            </Tr>
          ))
        ) : items.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              <EmptyState
                icon={Layers}
                title="Belum ada data jenjang"
                description="Jenjang sekolah siswa wajib diisi. Pilih 'Tambah Jenjang' untuk menambahkan datanya"
              />
            </Td>
          </Tr>
        ) : (
          items.map((item, index) => (
            <Tr key={item.id} className={styles.row} {...getRowProps(item, index)}>
              <Td className={styles.handleCell}>
                <button type="button" className={styles.handle} {...getHandleProps(item, index)}>
                  <GripVertical aria-hidden="true" />
                </button>
              </Td>
              <Td className={styles.noCell}>{item.urutan}</Td>
              <Td className={styles.levelCell}>
                <span className={styles.mobileLabel}>No.</span>
                <Badge tone={jenjangTone(item.jenjang)}>{item.jenjang}</Badge>
              </Td>
              <Td className={styles.tarifCell}>
                <span className={styles.mobileLabel}>Tarif</span>
                {item.defaultTarif === null ? '-' : formatRupiah(item.defaultTarif)}
              </Td>
              <Td className={styles.durasiCell}>
                <span className={styles.mobileLabel}>Durasi</span>
                {item.defaultDurasi === null ? '-' : `${item.defaultDurasi} menit`}
              </Td>
              <Td className={styles.kelasCell}>
                <span className={styles.mobileLabel}>Kelas</span>
                {formatKelas(item)}
              </Td>
              <Td className={styles.actionsCell}>
                <span className={styles.actions}>
                  <IconButton
                    aria-label={`Edit jenjang ${item.jenjang}`}
                    className={styles.action}
                    onClick={() => onEdit(item)}
                  >
                    <Pencil />
                  </IconButton>
                  <IconButton
                    aria-label={`Hapus jenjang ${item.jenjang}`}
                    className={cx(styles.action, styles.danger)}
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 />
                  </IconButton>
                </span>
              </Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
