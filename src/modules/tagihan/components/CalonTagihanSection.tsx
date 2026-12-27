import { useState } from 'react'
import { ChevronDown, Plus, Search } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { EmptyState, Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Alert, Avatar, Button, Input, Modal, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useCalonTagihan } from '../hooks'
import type { CalonTagihan } from '../types'
import { BuatTagihanForm } from './BuatTagihanForm'
import styles from './CalonTagihanSection.module.css'

const PAGE_SIZE = 5

export function CalonTagihanSection() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [selected, setSelected] = useState<CalonTagihan | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const debouncedSearch = useDebouncedValue(search, 300)
  const { calon, total, isPending, errorMessage } = useCalonTagihan({
    search: debouncedSearch,
    page,
    pageSize: PAGE_SIZE,
  })

  const filtered = Boolean(search.trim() || debouncedSearch.trim())

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className={styles.section}>
      <div className={styles.filters}>
        <Input
          type="search"
          className={styles.search}
          prefix={<Search />}
          placeholder="Cari tagihan berdasarkan nama siswa…"
          aria-label="Cari tagihan berdasarkan nama siswa"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
        <Button
          variant={selected ? 'primary' : 'outline-primary'}
          className={styles.addButton}
          onClick={() => selected && setFormOpen(true)}
        >
          <Plus />
          Buat Tagihan
        </Button>
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={styles.list} aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} height={70} className={styles.skeleton} />
          ))}
        </div>
      ) : calon.length === 0 ? (
        <div className={styles.empty}>
          {filtered ? (
            'Tidak ada tagihan'
          ) : (
            <EmptyState
              image={null}
              title="Tidak ada tagihan siswa"
              description="Tagihan siswa akan muncul jika ada pertemuan yang sudah selesai"
            />
          )}
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {calon.map((item) => {
              const open = expanded.has(item.siswaId)
              const panelId = `tagihan-${item.siswaId}-pertemuan`
              const namaId = `tagihan-${item.siswaId}-nama`
              return (
                <li key={item.siswaId}>
                  <article className={cx(styles.card, open && styles.expanded)}>
                    <div className={styles.row}>
                      <span className={styles.check}>
                        <input
                          type="checkbox"
                          className={styles.checkbox}
                          aria-labelledby={namaId}
                          checked={selected?.siswaId === item.siswaId}
                          disabled={selected !== null && selected.siswaId !== item.siswaId}
                          onChange={() => setSelected((prev) => (prev?.siswaId === item.siswaId ? null : item))}
                        />
                      </span>
                      <button
                        type="button"
                        className={styles.toggle}
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => toggle(item.siswaId)}
                      >
                        <Avatar nama={item.nama} className={styles.avatar} />
                        <span className={styles.identity}>
                          <span id={namaId} className={styles.nama}>
                            {item.nama}
                          </span>
                          <span className={styles.meta}>{item.jumlahPertemuan} pertemuan</span>
                        </span>
                        <span className={styles.subtotal}>{formatRupiah(item.subtotal)}</span>
                        <ChevronDown className={styles.chevron} aria-hidden="true" />
                      </button>
                    </div>

                    {open && (
                      <div id={panelId} className={styles.body}>
                        <Table>
                          <THead>
                            <Tr>
                              <Th>Mapel</Th>
                              <Th>Tanggal</Th>
                              <Th>Jam</Th>
                              <Th className={styles.num}>Tarif</Th>
                              <Th className={styles.num}>Biaya Tambahan</Th>
                              <Th className={styles.num}>Jumlah</Th>
                            </Tr>
                          </THead>
                          <TBody>
                            {item.pertemuan.map((pertemuan) => (
                              <Tr key={pertemuan.id}>
                                <Td>{pertemuan.mapel}</Td>
                                <Td>{formatTanggal(pertemuan.tanggal)}</Td>
                                <Td>
                                  {pertemuan.jamMulai} – {pertemuan.jamSelesai}
                                </Td>
                                <Td className={styles.num}>{formatRupiah(pertemuan.tarif)}</Td>
                                <Td className={styles.num}>{formatRupiah(pertemuan.biayaTambahan)}</Td>
                                <Td className={styles.num}>{formatRupiah(pertemuan.jumlah)}</Td>
                              </Tr>
                            ))}
                          </TBody>
                        </Table>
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

      <Modal open={formOpen && selected !== null} onClose={closeForm} title="Buat Tagihan" description={selected?.nama}>
        {selected && (
          <BuatTagihanForm
            calon={selected}
            onCancel={closeForm}
            onSuccess={(message) => {
              closeForm()
              setSelected(null)
              toast.success(message)
            }}
            onError={toast.error}
          />
        )}
      </Modal>
    </div>
  )
}
