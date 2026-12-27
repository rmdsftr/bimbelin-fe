import { useState } from 'react'
import { useNavigate } from 'react-router'
import { UserPlus } from 'lucide-react'
import { Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Modal } from '@/shared/ui'
import { SiswaFilters } from '../components/SiswaFilters'
import { SiswaSummary } from '../components/SiswaSummary'
import { SiswaTable } from '../components/SiswaTable'
import { TambahSiswaForm } from '../components/TambahSiswaForm'
import { useSiswaList, useSiswaSummary } from '../hooks'
import type { JenjangFilter, StatusFilter } from '../labels'
import styles from './DataSiswaPage.module.css'

const PAGE_SIZE = 10

export function DataSiswaPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [jenjang, setJenjang] = useState<JenjangFilter>('semua')
  const [status, setStatus] = useState<StatusFilter>('semua')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const { summary, isPending: isSummaryPending } = useSiswaSummary()
  const [tambahOpen, setTambahOpen] = useState(false)
  const closeTambah = () => setTambahOpen(false)

  const { siswa, total, isPending, errorMessage } = useSiswaList({
    search: debouncedSearch,
    jenjang: jenjang === 'semua' ? undefined : jenjang,
    status: status === 'semua' ? undefined : status,
    page,
    pageSize: PAGE_SIZE,
  })

  const filtered = Boolean(search.trim() || debouncedSearch.trim()) || jenjang !== 'semua' || status !== 'semua'

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Data Siswa</h1>
          <p className={styles.subtitle}>Kelola data siswa yang terdaftar di Bimbel.in.</p>
        </div>
        <Button className={styles.addButton} onClick={() => setTambahOpen(true)}>
          <UserPlus />
          Tambah Siswa
        </Button>
      </header>

      <Modal
        open={tambahOpen}
        onClose={closeTambah}
        title="Tambah Siswa"
        description="Isi data siswa baru beserta data wali siswanya."
      >
        <TambahSiswaForm
          onCancel={closeTambah}
          onSuccess={(message) => {
            closeTambah()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>

      <SiswaSummary summary={summary} isPending={isSummaryPending} />

      <SiswaFilters
        search={search}
        jenjang={jenjang}
        status={status}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        onJenjangChange={(value) => {
          setJenjang(value)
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
          <SiswaTable
            siswa={siswa}
            isPending={isPending}
            filtered={filtered}
            skeletonRows={PAGE_SIZE}
            onDetail={(item) => navigate(`/owner/siswa/${item.id}`)}
          />
          <div className={styles.footer}>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
          </div>
        </section>
      )}
    </div>
  )
}
