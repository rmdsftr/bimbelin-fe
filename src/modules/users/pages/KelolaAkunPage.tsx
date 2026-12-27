import { useState } from 'react'
import { useNavigate } from 'react-router'
import { UserPlus } from 'lucide-react'
import { Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Modal } from '@/shared/ui'
import { AkunFilters } from '../components/AkunFilters'
import { AkunSummary } from '../components/AkunSummary'
import { AkunTable } from '../components/AkunTable'
import { DaftarAkunForm } from '../components/DaftarAkunForm'
import { useUserSummary, useUsers } from '../hooks'
import type { RoleFilter, StatusFilter } from '../labels'
import styles from './KelolaAkunPage.module.css'

const PAGE_SIZE = 10

export function KelolaAkunPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<RoleFilter>('semua')
  const [status, setStatus] = useState<StatusFilter>('semua')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const { summary, isPending: isSummaryPending } = useUserSummary()
  const [daftarOpen, setDaftarOpen] = useState(false)
  const closeDaftar = () => setDaftarOpen(false)

  const { users, total, isPending, errorMessage } = useUsers({
    search: debouncedSearch,
    role: role === 'semua' ? undefined : role,
    status: status === 'semua' ? undefined : status,
    page,
    pageSize: PAGE_SIZE,
  })

  const filtered = Boolean(search.trim() || debouncedSearch.trim()) || role !== 'semua' || status !== 'semua'

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Kelola Akun</h1>
          <p className={styles.subtitle}>Kelola akun owner dan tutor yang terdaftar di Bimbel.in.</p>
        </div>
        <Button className={styles.addButton} onClick={() => setDaftarOpen(true)}>
          <UserPlus />
          Daftarkan Akun
        </Button>
      </header>

      <Modal
        open={daftarOpen}
        onClose={closeDaftar}
        title="Daftarkan Akun"
        description="Isi data akun baru untuk owner atau tutor."
      >
        <DaftarAkunForm
          onCancel={closeDaftar}
          onSuccess={(message) => {
            closeDaftar()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>

      <AkunSummary summary={summary} isPending={isSummaryPending} />

      <AkunFilters
        search={search}
        role={role}
        status={status}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        onRoleChange={(value) => {
          setRole(value)
          setPage(1)
        }}
        onStatusChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
      />

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <section className={styles.card}>
          <AkunTable
            users={users}
            isPending={isPending}
            filtered={filtered}
            skeletonRows={PAGE_SIZE}
            onDetail={(user) => navigate(`/owner/akun/${user.id}`)}
          />
          <div className={styles.footer}>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
          </div>
        </section>
      )}
    </div>
  )
}
