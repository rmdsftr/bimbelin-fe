import { Eye } from 'lucide-react'
import { EmptyState } from '@/shared/components'
import { Avatar, Badge, Button, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { jenjangTone, statusLabel } from '../labels'
import type { Siswa } from '../types'
import styles from './SiswaTable.module.css'

type SiswaTableProps = {
  siswa: Siswa[]
  isPending: boolean
  filtered: boolean
  skeletonRows: number
  onDetail: (siswa: Siswa) => void
}

const COLUMN_COUNT = 6

function SkeletonRow() {
  return (
    <Tr className={styles.row}>
      <Td className={styles.namaCell}>
        <span className={styles.siswa}>
          <Skeleton circle width={28} height={28} />
          <Skeleton width={140} />
        </span>
      </Td>
      <Td className={styles.jenjangCell}>
        <Skeleton width={44} height={22} />
      </Td>
      <Td className={styles.kelasCell}>
        <Skeleton width={24} />
      </Td>
      <Td className={styles.sekolahCell}>
        <Skeleton width={160} />
      </Td>
      <Td className={styles.statusCell}>
        <Skeleton width={64} height={22} />
      </Td>
      <Td className={styles.actionCell}>
        <Skeleton width={96} height={30} className={styles.actionSkeleton} />
      </Td>
    </Tr>
  )
}

export function SiswaTable({ siswa, isPending, filtered, skeletonRows, onDetail }: SiswaTableProps) {
  return (
    <Table className={styles.table} aria-busy={isPending || undefined}>
      <THead className={styles.head}>
        <Tr>
          <Th>Nama Siswa</Th>
          <Th>Jenjang</Th>
          <Th>Kelas</Th>
          <Th>Sekolah</Th>
          <Th>Status</Th>
          <Th className={styles.actionCell}>Aksi</Th>
        </Tr>
      </THead>
      <TBody className={styles.body}>
        {isPending ? (
          Array.from({ length: skeletonRows }, (_, i) => <SkeletonRow key={i} />)
        ) : siswa.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              {filtered ? (
                'Tidak ada siswa yang cocok'
              ) : (
                <EmptyState
                  title="Belum ada data siswa"
                  description="Pilih 'Tambah Siswa' untuk menambahkan data pertama"
                />
              )}
            </Td>
          </Tr>
        ) : (
          siswa.map((item) => (
            <Tr key={item.id} className={styles.row}>
              <Td className={styles.namaCell}>
                <span className={styles.siswa}>
                  <Avatar nama={item.nama} foto={null} size="sm" />
                  <span className={styles.nama}>{item.nama}</span>
                </span>
              </Td>
              <Td className={styles.jenjangCell}>
                <Badge tone={jenjangTone(item.jenjang)}>{item.jenjang}</Badge>
              </Td>
              <Td className={styles.kelasCell}>
                <span className={styles.kelasLabel}>Kelas </span>
                {item.kelas}
              </Td>
              <Td className={styles.sekolahCell}>{item.sekolah}</Td>
              <Td className={styles.statusCell}>
                <Badge tone={item.status === 'aktif' ? 'success' : 'neutral'} dot>
                  {statusLabel[item.status]}
                </Badge>
              </Td>
              <Td className={styles.actionCell}>
                <Button
                  variant="ghost"
                  className={styles.detail}
                  aria-label={`Lihat detail ${item.nama}`}
                  onClick={() => onDetail(item)}
                >
                  <Eye />
                  <span className={styles.detailLabel}>Lihat detail</span>
                </Button>
              </Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
