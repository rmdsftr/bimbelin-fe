import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { Alert, Button } from '@/shared/ui'
import { SiswaFilters } from '../components/SiswaFilters'
import { SiswaSummary } from '../components/SiswaSummary'
import { SiswaTable } from '../components/SiswaTable'
import { useSiswaList, useSiswaSummary } from '../hooks'
import type { JenjangFilter, StatusFilter } from '../labels'
import styles from './DataSiswaPage.module.css'

const PAGE_SIZE = 10

export function DataSiswaPage() {
  const [search, setSearch] = useState('')
  const [jenjang, setJenjang] = useState<JenjangFilter>('semua')
  const [status, setStatus] = useState<StatusFilter>('semua')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const { summary, isPending: isSummaryPending } = useSiswaSummary()

  const { siswa, total, isPending, errorMessage } = useSiswaList({
    search: debouncedSearch,
    jenjang: jenjang === 'semua' ? undefined : jenjang,
    status: status === 'semua' ? undefined : status,
    page,
    pageSize: PAGE_SIZE,
  })

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Data Siswa</h1>
          <p className={styles.subtitle}>Kelola data siswa yang terdaftar di Bimbel.in.</p>
        </div>
        <Button className={styles.addButton}>
          <UserPlus />
          Tambah Siswa
        </Button>
      </header>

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
          <SiswaTable siswa={siswa} isPending={isPending} skeletonRows={PAGE_SIZE} />
          <div className={styles.footer}>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
          </div>
        </section>
      )}
    </div>
  )
}
