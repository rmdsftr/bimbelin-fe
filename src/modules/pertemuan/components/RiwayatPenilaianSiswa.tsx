import { useRef, useState } from 'react'
import { CalendarDays, ChevronDown, Clock, Info as InfoIcon, StickyNote, UserRound, type LucideIcon } from 'lucide-react'
import ilustrasiKosong from '@/assets/empty4.png'
import { GenerateLaporanButton } from '@/modules/laporan'
import { EmptyState, FilterDropdown, Pagination } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { toast } from '@/shared/lib/toast'
import { Alert, Badge, Skeleton } from '@/shared/ui'
import { useAmbilIdRiwayatPenilaian, useRiwayatPenilaianSiswa } from '../hooks'
import { formatTanggal, periodeLabel, toPeriodeRange, urutanOptions, type PeriodeFilter as Periode } from '../labels'
import { PenilaianKomponenList } from './PenilaianKomponenList'
import { MapelFilter } from './PertemuanFilters'
import { PeriodeFilter } from './PeriodeFilter'
import penilaianStyles from './PertemuanPenilaian.module.css'
import styles from './RiwayatPenilaianSiswa.module.css'

const PAGE_SIZE = 10

const noop = () => undefined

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

type RiwayatPenilaianSiswaProps = {
  siswaId: string
  onLaporanDibuat: (laporanId: string) => void
}

export function RiwayatPenilaianSiswa({ siswaId, onLaporanDibuat }: RiwayatPenilaianSiswaProps) {
  const [periode, setPeriode] = useState<Periode>({ preset: 'semua' })
  const [mapel, setMapel] = useState('')
  const [urutan, setUrutan] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [semuaId, setSemuaId] = useState<string[] | null>(null)
  const [memuatSemua, setMemuatSemua] = useState(false)
  const selectAllRun = useRef(0)
  const range = toPeriodeRange(periode)
  const filter = {
    mapelId: mapel || undefined,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    urutan,
    pageSize: PAGE_SIZE,
  }
  const filtered = mapel !== '' || periode.preset !== 'semua'
  const { riwayat, total, isPending, errorMessage } = useRiwayatPenilaianSiswa(siswaId, { ...filter, page })
  const ambilSemuaId = useAmbilIdRiwayatPenilaian(siswaId, { onError: toast.error })

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const flip = (id: string) => (prev: Set<string>) => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  }

  const select = (id: string) => setSelected(flip(id))

  const resetSelection = () => {
    selectAllRun.current += 1
    setSelected(new Set())
    setSemuaId(null)
    setMemuatSemua(false)
  }

  const selectedCount = selected.size
  const hasSelected = selectedCount > 0
  const allChecked = semuaId !== null && semuaId.length > 0 && semuaId.every((id) => selected.has(id))

  const toggleAll = async () => {
    if (allChecked) {
      resetSelection()
      return
    }
    selectAllRun.current += 1
    const run = selectAllRun.current
    setMemuatSemua(true)
    const ids = await ambilSemuaId(filter)
    if (run !== selectAllRun.current) return
    setMemuatSemua(false)
    if (!ids) return
    setSemuaId(ids)
    setSelected(new Set(ids))
  }

  const canSelect = mapel !== '' && periode.preset !== 'semua'

  const getLaporanInput = async () => ({
    siswaId,
    periodeMulai: range.dari,
    periodeSelesai: range.sampai,
    pertemuanSiswaIds: [...selected],
  })

  return (
    <section className={styles.section} aria-labelledby="riwayat-penilaian-title">
      <header className={styles.top}>
        <div className={styles.heading}>
          <h2 id="riwayat-penilaian-title" className={styles.title}>
            Penilaian
          </h2>
          <p className={styles.description}>Riwayat penilaian siswa dari semua tutor</p>
        </div>
        <div className={styles.controls}>
          <MapelFilter
            value={mapel}
            onChange={(value) => {
              setMapel(value)
              resetSelection()
              setPage(1)
            }}
          />
          <PeriodeFilter
            value={periode}
            onChange={(value) => {
              setPeriode(value)
              resetSelection()
              setPage(1)
            }}
          />
          <GenerateLaporanButton
            active={hasSelected}
            description={[riwayat[0]?.mapel, periodeLabel(periode)].filter(Boolean).join(' · ')}
            getInput={getLaporanInput}
            onSuccess={(message, laporanId) => {
              toast.success(message)
              setMapel('')
              setPeriode({ preset: 'semua' })
              setPage(1)
              resetSelection()
              onLaporanDibuat(laporanId)
            }}
            onError={toast.error}
          />
        </div>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.selection}>
          {!canSelect && (
            <p className={styles.hint}>
              <InfoIcon aria-hidden="true" />
              Pilih mata pelajaran dan periode yang ingin dibuat laporan
            </p>
          )}
          {canSelect && total > 0 && (
            <>
              <label className={styles.selectAll} aria-busy={memuatSemua}>
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={allChecked}
                  disabled={memuatSemua}
                  onChange={() => void toggleAll()}
                />
                Pilih semua
              </label>
              {hasSelected && <span className={styles.selectedCount}>{selectedCount} pertemuan dipilih</span>}
            </>
          )}
        </div>
        <FilterDropdown
          label="Urutan"
          options={urutanOptions}
          value={urutan}
          className={styles.urutan}
          onChange={(value) => {
            setUrutan(value)
            setPage(1)
          }}
        />
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={penilaianStyles.list} aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} height={70} className={styles.skeleton} />
          ))}
        </div>
      ) : riwayat.length === 0 ? (
        <div className={styles.empty}>
          {filtered ? (
            'Tidak ada penilaian'
          ) : (
            <EmptyState
              image={ilustrasiKosong}
              title="Belum ada penilaian"
              description="Riwayat penilaian siswa akan muncul jika sudah memiliki pertemuan selesai"
            />
          )}
        </div>
      ) : (
        <>
          <ul className={penilaianStyles.list}>
            {riwayat.map((item) => {
              const open = expanded.has(item.pertemuanSiswaId)
              const panelId = `riwayat-penilaian-${item.pertemuanSiswaId}`
              return (
                <li key={item.pertemuanSiswaId}>
                  <article className={cx(penilaianStyles.card, styles.card, open && penilaianStyles.expanded)}>
                    <button
                      type="button"
                      className={cx(styles.toggle, canSelect && styles.toggleSelecting)}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => toggle(item.pertemuanSiswaId)}
                    >
                      <span className={styles.header}>
                        <span className={styles.mapel}>{item.mapel}</span>
                        <span className={styles.headerEnd}>
                          {item.sudahDilaporkan && <Badge>Sudah dilaporkan</Badge>}
                          <ChevronDown className={penilaianStyles.chevron} aria-hidden="true" />
                        </span>
                      </span>
                      <span className={styles.infoList}>
                        <Info icon={CalendarDays} label="Tanggal" value={formatTanggal(item.tanggal)} />
                        <Info icon={Clock} label="Waktu" value={`${item.jamMulai} – ${item.jamSelesai}`} />
                        <Info
                          icon={UserRound}
                          label="Tutor"
                          value={item.penilaian.map((penilaian) => penilaian.namaTutor).join(', ')}
                        />
                      </span>
                    </button>
                    {canSelect && (
                      <span className={styles.check}>
                        <input
                          type="checkbox"
                          className={styles.checkbox}
                          aria-label={`${item.mapel}, ${formatTanggal(item.tanggal)}`}
                          checked={selected.has(item.pertemuanSiswaId)}
                          disabled={item.sudahDilaporkan}
                          onChange={() => select(item.pertemuanSiswaId)}
                        />
                      </span>
                    )}
                    {open && (
                      <div id={panelId} className={penilaianStyles.body}>
                        <div className={penilaianStyles.penilaianList}>
                          {item.penilaian.map((penilaian) => (
                            <div key={penilaian.id} className={penilaianStyles.penilaian}>
                              <div className={penilaianStyles.penilaianHeader}>
                                <div className={penilaianStyles.penilai}>
                                  <span className={penilaianStyles.namaTutor}>Oleh {penilaian.namaTutor}</span>
                                </div>
                                {penilaian.catatanTutor && (
                                  <p className={penilaianStyles.catatan}>
                                    <StickyNote className={penilaianStyles.catatanIcon} aria-label="Catatan tutor" />
                                    <span className={penilaianStyles.catatanTeks}>{penilaian.catatanTutor}</span>
                                  </p>
                                )}
                              </div>
                              <PenilaianKomponenList
                                komponen={penilaian.komponen}
                                editable={false}
                                onReorder={noop}
                                onDelete={noop}
                              />
                            </div>
                          ))}
                        </div>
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
