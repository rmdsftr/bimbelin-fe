import { Eye } from 'lucide-react'
import ilustrasiPengguna from '@/assets/empty2.png'
import { EmptyState } from '@/shared/components'
import { Avatar, Badge, Button, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useSession } from '../hooks'
import { roleLabel, statusLabel } from '../labels'
import type { UserListItem } from '../types'
import styles from './AkunTable.module.css'

type AkunTableProps = {
  users: UserListItem[]
  isPending: boolean
  filtered: boolean
  skeletonRows: number
  onDetail: (user: UserListItem) => void
}

const COLUMN_COUNT = 5

function SkeletonRow() {
  return (
    <Tr className={styles.row}>
      <Td className={styles.userCell}>
        <span className={styles.user}>
          <Skeleton circle width={28} height={28} />
          <Skeleton width={120} />
        </span>
      </Td>
      <Td className={styles.emailCell}>
        <Skeleton width={180} />
      </Td>
      <Td className={styles.roleCell}>
        <Skeleton width={52} height={22} />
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

export function AkunTable({ users, isPending, filtered, skeletonRows, onDetail }: AkunTableProps) {
  const { user: currentUser } = useSession()

  return (
    <Table className={styles.table} aria-busy={isPending || undefined}>
      <THead className={styles.head}>
        <Tr>
          <Th>Pengguna</Th>
          <Th>Email</Th>
          <Th>Role</Th>
          <Th>Status</Th>
          <Th className={styles.actionCell}>Aksi</Th>
        </Tr>
      </THead>
      <TBody className={styles.body}>
        {isPending ? (
          Array.from({ length: skeletonRows }, (_, i) => <SkeletonRow key={i} />)
        ) : users.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              {filtered ? (
                'Tidak ada akun yang cocok'
              ) : (
                <EmptyState
                  image={ilustrasiPengguna}
                  title="Belum ada pengguna"
                  description="Pilih 'Daftarkan Akun' untuk menambahkan akun pengguna baru"
                />
              )}
            </Td>
          </Tr>
        ) : (
          users.map((user) => (
            <Tr key={user.id} className={styles.row}>
              <Td className={styles.userCell}>
                <span className={styles.user}>
                  <Avatar nama={user.nama} foto={user.foto} size="sm" />
                  <span className={styles.nama}>{user.nama}</span>
                </span>
              </Td>
              <Td className={styles.emailCell}>{user.email}</Td>
              <Td className={styles.roleCell}>
                <Badge tone={user.role === 'owner' ? 'primary' : 'info'}>{roleLabel[user.role]}</Badge>
              </Td>
              <Td className={styles.statusCell}>
                <Badge tone={user.status === 'aktif' ? 'success' : 'neutral'} dot>
                  {statusLabel[user.status]}
                </Badge>
              </Td>
              <Td className={styles.actionCell}>
                {user.id !== currentUser?.id && (
                  <Button
                    variant="ghost"
                    className={styles.detail}
                    aria-label={`Lihat detail ${user.nama}`}
                    onClick={() => onDetail(user)}
                  >
                    <Eye />
                    <span className={styles.detailLabel}>Lihat detail</span>
                  </Button>
                )}
              </Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
