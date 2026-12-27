import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Search } from 'lucide-react'
import { formatTanggal, PeriodeFilter, toPeriodeRange, type Periode } from '@/modules/pertemuan'
import { useSession } from '@/modules/users'
import { FilterDropdown, Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { formatRupiah } from '@/shared/lib/format'
import { Alert, Badge, Input, Skeleton } from '@/shared/ui'
import { useHonorTutorList } from '../hooks'
import {
  statusPembayaranLabel,
  statusPembayaranOptions,
  statusPembayaranTone,
  urutanOptions,
} from '../labels'
import type { StatusPembayaran, TagihanUrutan } from '../types'
import styles from './TagihanSection.module.css'

const PAGE_SIZE = 10
const TIDAK_ADA_HONOR = 'Tidak ada honor'

type HonorTutorSectionProps = {
  tutorId?: string
  detailPath?: string
  empty?: ReactNode
}

export function HonorTutorSection({
  tutorId,
  detailPath = '/tutor/honor',
  empty = TIDAK_ADA_HONOR,
}: HonorTutorSectionProps) {
  const { user } = useSession()
  const [search, setSearch] = useState('')
  const [periode, setPeriode] = useState<Periode>({ preset: 'semua' })
  const [statusPembayaran, setStatusPembayaran] = useState<StatusPembayaran | ''>('')
  const [urutan, setUrutan] = useState<TagihanUrutan>('desc')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const range = toPeriodeRange(periode)
  const { honor, total, isPending, errorMessage } = useHonorTutorList(tutorId ?? user?.id, {
    search: debouncedSearch,
    statusPembayaran: statusPembayaran || undefined,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    urutan,
    page,
    pageSize: PAGE_SIZE,
  })

  const filtered =
    Boolean(search.trim() || debouncedSearch.trim()) || periode.preset !== 'semua' || statusPembayaran !== ''

  return (
    <section className={styles.section} aria-label="Daftar honor">
      <div className={styles.filters}>
        <Input
          type="search"
          className={styles.search}
          prefix={<Search />}
          placeholder="Cari nomor honor…"
          aria-label="Cari nomor honor"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
        <div className={styles.dropdowns}>
          <PeriodeFilter
            value={periode}
            onChange={(value) => {
              setPeriode(value)
              setPage(1)
            }}
          />
          <FilterDropdown
            label="Status Pembayaran"
            className={styles.wide}
            options={statusPembayaranOptions}
            value={statusPembayaran}
            onChange={(value) => {
              setStatusPembayaran(value)
              setPage(1)
            }}
          />
          <FilterDropdown
            label="Urutan"
            options={urutanOptions}
            value={urutan}
            onChange={(value) => {
              setUrutan(value)
              setPage(1)
            }}
          />
        </div>
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={styles.list} aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} height={92} className={styles.skeleton} />
          ))}
        </div>
      ) : honor.length === 0 ? (
        <div className={styles.empty}>{filtered ? TIDAK_ADA_HONOR : empty}</div>
      ) : (
        <>
          <ul className={styles.list}>
            {honor.map((item) => (
              <li key={item.id}>
                <article className={styles.card}>
                  <div className={styles.info}>
                    <Link to={`${detailPath}/${item.id}`} className={styles.nomor}>
                      {item.nomor}
                    </Link>
                    <span className={styles.meta}>
                      {formatTanggal(item.tanggal)} · {item.jumlahItem} pertemuan
                    </span>
                  </div>
                  <div className={styles.side}>
                    <span className={styles.total}>{formatRupiah(item.total)}</span>
                    <Badge tone={statusPembayaranTone[item.statusPembayaran]}>
                      {statusPembayaranLabel[item.statusPembayaran]}
                    </Badge>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </>
      )}
    </section>
  )
}
