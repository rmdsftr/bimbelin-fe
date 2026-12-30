import { useState } from 'react'
import { CalendarRange, ChevronDown, ListChecks, UserRound, type LucideIcon } from 'lucide-react'
import ilustrasiKosong from '@/assets/empty4.png'
import {
  formatTanggalWaktu,
  MapelFilter,
  PeriodeFilter,
  periodeLabel,
  toPeriodeRange,
  type Periode,
} from '@/modules/pertemuan'
import { EmptyState, FilterDropdown, Pagination } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Alert, Badge, Skeleton } from '@/shared/ui'
import { useLaporanSiswa } from '../hooks'
import { statusLabel, statusOptions, statusTone, urutanOptions } from '../labels'
import type { LaporanStatus } from '../types'
import { DownloadLaporanButton } from './DownloadLaporanButton'
import { GrafikNilai } from './GrafikNilai'
import { LaporanAksi } from './LaporanAksi'
import styles from './LaporanSiswaSection.module.css'
import { NarasiTeks } from './NarasiTeks'

const PAGE_SIZE = 10

type InfoProps = {
  icon: LucideIcon
  label: string
  value: string
}

function Info({ icon: Icon, label, value }: InfoProps) {
  return (
    <span className={styles.info}>
      <span className={styles.infoIcon} aria-hidden="true">
        <Icon />
      </span>
      <span className={styles.infoText}>
        <span className={styles.infoLabel}>{label}</span>
        <span className={styles.infoValue}>{value}</span>
      </span>
    </span>
  )
}

type LaporanSiswaSectionProps = {
  siswaId: string
  bukaLaporanId?: string
}

export function LaporanSiswaSection({ siswaId, bukaLaporanId }: LaporanSiswaSectionProps) {
  const [mapel, setMapel] = useState('')
  const [periode, setPeriode] = useState<Periode>({ preset: 'semua' })
  const [status, setStatus] = useState<LaporanStatus | ''>('')
  const [urutan, setUrutan] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(bukaLaporanId ? [bukaLaporanId] : []))
  const range = toPeriodeRange(periode)
  const { laporan, total, isPending, errorMessage } = useLaporanSiswa(siswaId, {
    mapelId: mapel || undefined,
    status: status || undefined,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    urutan,
    page,
    pageSize: PAGE_SIZE,
  })
  const filtered = mapel !== '' || periode.preset !== 'semua' || status !== ''

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <section className={styles.section} aria-labelledby="laporan-siswa-title">
      <header className={styles.top}>
        <div className={styles.heading}>
          <h2 id="laporan-siswa-title" className={styles.title}>
            Laporan
          </h2>
          <p className={styles.description}>Laporan perkembangan siswa</p>
        </div>
        <div className={styles.controls}>
          <MapelFilter
            value={mapel}
            onChange={(value) => {
              setMapel(value)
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
          <FilterDropdown
            label="Status"
            options={statusOptions}
            value={status}
            onChange={(value) => {
              setStatus(value)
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
      </header>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={styles.list} aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} height={70} className={styles.skeleton} />
          ))}
        </div>
      ) : laporan.length === 0 ? (
        <div className={styles.empty}>
          {filtered ? (
            'Tidak ada laporan'
          ) : (
            <EmptyState
              image={ilustrasiKosong}
              title="Belum ada laporan"
              description="Laporan pembelajaran akan tampil jika laporan sudah pernah dibuat dari riwayat penilaian"
            />
          )}
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {laporan.map((item) => {
              const open = expanded.has(item.id)
              const panelId = `laporan-siswa-${item.id}`
              return (
                <li key={item.id}>
                  <article className={cx(styles.card, open && styles.expanded)}>
                    <button
                      type="button"
                      className={styles.toggle}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => toggle(item.id)}
                    >
                      <span className={styles.header}>
                        <span className={styles.mapel}>{item.mapel}</span>
                        <span className={styles.headerEnd}>
                          <Badge tone={statusTone[item.status]}>{statusLabel[item.status]}</Badge>
                          <ChevronDown className={styles.chevron} aria-hidden="true" />
                        </span>
                      </span>
                      <span className={styles.infoList}>
                        <Info
                          icon={CalendarRange}
                          label="Periode"
                          value={periodeLabel({ preset: 'rentang', dari: item.periodeMulai, sampai: item.periodeSelesai })}
                        />
                        <Info icon={ListChecks} label="Pertemuan" value={`${item.pertemuan.length} pertemuan`} />
                        <Info
                          icon={UserRound}
                          label="Dibuat"
                          value={[item.dibuatOleh?.nama, formatTanggalWaktu(item.createdAt)].filter(Boolean).join(' · ')}
                        />
                      </span>
                    </button>
                    {open && (
                      <div id={panelId} className={styles.body}>
                        <GrafikNilai data={item.pertemuan} />
                        <p className={styles.narasi}>
                          <NarasiTeks teks={item.narasi} />
                        </p>
                        {item.status === 'draft' ? <LaporanAksi laporan={item} /> : <DownloadLaporanButton laporanId={item.id} />}
                      </div>
                    )}
                  </article>
                </li>
              )
            })}
          </ul>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </>
      )}
    </section>
  )
}
