import ilustrasiKosong from '@/assets/empty4.png'
import { formatTanggalWaktu } from '@/modules/pertemuan'
import { EmptyState } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Avatar, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { LogAktivitas } from '../types'
import styles from './LogAktivitasTable.module.css'

type LogAktivitasTableProps = {
  log: LogAktivitas[]
  isPending: boolean
  filtered: boolean
  skeletonRows: number
}

const COLUMN_COUNT = 3

function SkeletonRow() {
  return (
    <Tr className={styles.row}>
      <Td className={styles.namaCell}>
        <span className={styles.pengguna}>
          <Skeleton circle width={28} height={28} />
          <Skeleton width={130} />
        </span>
      </Td>
      <Td className={styles.aktivitasCell}>
        <Skeleton width={240} />
      </Td>
      <Td className={styles.waktuCell}>
        <Skeleton width={130} />
      </Td>
    </Tr>
  )
}

export function LogAktivitasTable({ log, isPending, filtered, skeletonRows }: LogAktivitasTableProps) {
  return (
    <Table className={styles.table} aria-busy={isPending || undefined}>
      <THead className={styles.head}>
        <Tr>
          <Th>Pengguna</Th>
          <Th>Aktivitas</Th>
          <Th>Waktu</Th>
        </Tr>
      </THead>
      <TBody className={styles.body}>
        {isPending ? (
          Array.from({ length: skeletonRows }, (_, i) => <SkeletonRow key={i} />)
        ) : log.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              {filtered ? (
                'Tidak ada aktivitas yang cocok'
              ) : (
                <EmptyState
                  image={ilustrasiKosong}
                  title="Belum ada aktivitas"
                  description="Aktivitas akan muncul jika owner atau tutor sudah melakukan perubahan"
                />
              )}
            </Td>
          </Tr>
        ) : (
          log.map((item) => (
            <Tr key={item.id} className={styles.row}>
              <Td className={styles.namaCell}>
                <span className={styles.pengguna}>
                  <Avatar nama={item.nama ?? '?'} foto={null} size="sm" />
                  <span className={cx(styles.nama, item.nama === null && styles.kosong)}>
                    {item.nama ?? 'Tidak diketahui'}
                  </span>
                </span>
              </Td>
              <Td className={styles.aktivitasCell}>{item.aktivitas}</Td>
              <Td className={styles.waktuCell}>{formatTanggalWaktu(item.waktu)}</Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
