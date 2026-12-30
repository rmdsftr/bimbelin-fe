import { useState } from 'react'
import { Search } from 'lucide-react'
import { PeriodeFilter, toPeriodeRange, type Periode } from '@/modules/pertemuan'
import { Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { Alert, Input } from '@/shared/ui'
import { LogAktivitasTable } from '../components/LogAktivitasTable'
import { useLogAktivitas } from '../hooks'
import styles from './LogAktivitasPage.module.css'

const PAGE_SIZE = 10

export function LogAktivitasPage() {
  const [search, setSearch] = useState('')
  const [periode, setPeriode] = useState<Periode>({ preset: 'semua' })
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const range = toPeriodeRange(periode)
  const { log, total, isPending, errorMessage } = useLogAktivitas({
    search: debouncedSearch,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    page,
    pageSize: PAGE_SIZE,
  })

  const filtered = Boolean(search.trim() || debouncedSearch.trim()) || periode.preset !== 'semua'

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Log Aktivitas</h1>
        <p className={styles.subtitle}>Catatan aktivitas owner dan tutor di Bimbel.in.</p>
      </header>

      <div className={styles.filters}>
        <Input
          type="search"
          className={styles.search}
          prefix={<Search />}
          placeholder="Cari nama atau aktivitas…"
          aria-label="Cari nama atau aktivitas"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
        <PeriodeFilter
          value={periode}
          onChange={(value) => {
            setPeriode(value)
            setPage(1)
          }}
        />
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <section className={styles.card}>
          <LogAktivitasTable log={log} isPending={isPending} filtered={filtered} skeletonRows={PAGE_SIZE} />
          <div className={styles.footer}>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
          </div>
        </section>
      )}
    </div>
  )
}
