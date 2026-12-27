import { useState } from 'react'
import { Link } from 'react-router'
import { Search } from 'lucide-react'
import { formatTanggal, PeriodeFilter, toPeriodeRange, type Periode } from '@/modules/pertemuan'
import { EmptyState, FilterDropdown, Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { formatRupiah } from '@/shared/lib/format'
import { Alert, Badge, Input, Skeleton } from '@/shared/ui'
import { useTagihanList } from '../hooks'
import {
  statusPembayaranLabel,
  statusPembayaranOptions,
  statusPembayaranTone,
  tagihanStatusLabel,
  tagihanStatusOptions,
  tagihanStatusTone,
  urutanOptions,
} from '../labels'
import type { StatusPembayaran, TagihanStatus, TagihanUrutan } from '../types'
import styles from './TagihanSection.module.css'

const PAGE_SIZE = 10

export function TagihanSection() {
  const [search, setSearch] = useState('')
  const [periode, setPeriode] = useState<Periode>({ preset: 'semua' })
  const [status, setStatus] = useState<TagihanStatus | ''>('')
  const [statusPembayaran, setStatusPembayaran] = useState<StatusPembayaran | ''>('')
  const [urutan, setUrutan] = useState<TagihanUrutan>('desc')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const range = toPeriodeRange(periode)
  const { tagihan, total, isPending, errorMessage } = useTagihanList({
    search: debouncedSearch,
    status: status || undefined,
    statusPembayaran: statusPembayaran || undefined,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    urutan,
    page,
    pageSize: PAGE_SIZE,
  })

  const filtered =
    Boolean(search.trim() || debouncedSearch.trim()) ||
    periode.preset !== 'semua' ||
    status !== '' ||
    statusPembayaran !== ''

  return (
    <section className={styles.section} aria-labelledby="tagihan-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="tagihan-title" className={styles.title}>
            Tagihan
          </h2>
          <p className={styles.description}>Kelola pembayaran tagihan siswa</p>
        </div>
      </header>

      <div className={styles.filters}>
        <Input
          type="search"
          className={styles.search}
          prefix={<Search />}
          placeholder="Cari nama siswa atau nomor tagihan…"
          aria-label="Cari nama siswa atau nomor tagihan"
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
            label="Status"
            options={tagihanStatusOptions}
            value={status}
            onChange={(value) => {
              setStatus(value)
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
      ) : tagihan.length === 0 ? (
        <div className={styles.empty}>
          {filtered ? (
            'Tidak ada tagihan'
          ) : (
            <EmptyState
              title="Belum ada riwayat tagihan siswa"
              description="Riwayat tagihan akan muncul jika tagihan sudah dibuat"
            />
          )}
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {tagihan.map((item) => (
              <li key={item.id}>
                <article className={styles.card}>
                  <div className={styles.info}>
                    <span className={styles.nomorRow}>
                      <Link to={`/owner/tagihan/${item.id}`} className={styles.nomor}>
                        {item.nomor}
                      </Link>
                      <Badge tone={tagihanStatusTone[item.status]}>{tagihanStatusLabel[item.status]}</Badge>
                    </span>
                    <span className={styles.nama}>{item.namaSiswa}</span>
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
