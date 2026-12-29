import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { CalendarPlus } from 'lucide-react'
import ilustrasiJadwal from '@/assets/empty3.png'
import { EmptyState, FilterDropdown } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { toast } from '@/shared/lib/toast'
import { Button, Modal } from '@/shared/ui'
import { PertemuanFilters } from '../components/PertemuanFilters'
import { PertemuanSection } from '../components/PertemuanSection'
import { TambahPertemuanForm } from '../components/TambahPertemuanForm'
import { usePertemuanList } from '../hooks'
import {
  honorOptions,
  riwayatStatusOptions,
  toPeriodeRange,
  type HonorFilter,
  type PeriodeFilter,
  type RiwayatStatusFilter,
} from '../labels'
import type { Pertemuan } from '../types'
import styles from './PertemuanPage.module.css'

const PAGE_SIZE = 6

const toRiwayatStatus = (value: string | null): RiwayatStatusFilter =>
  riwayatStatusOptions.find((option) => option.value === value)?.value ?? 'semua'

const toHonorFilter = (value: string | null): HonorFilter =>
  honorOptions.find((option) => option.value === value)?.value ?? 'semua'

const toDetail = (item: Pertemuan) => `/owner/pertemuan/${item.id}`

export function PertemuanPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [periode, setPeriode] = useState<PeriodeFilter>({ preset: 'semua' })
  const [mapel, setMapel] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const riwayatStatus = toRiwayatStatus(searchParams.get('riwayat'))
  const honor = toHonorFilter(searchParams.get('honor'))
  const changeParam = (key: 'riwayat' | 'honor', value: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === 'semua') next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )
  const [mendatangPage, setMendatangPage] = useState(1)
  const [riwayatPage, setRiwayatPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const range = toPeriodeRange(periode)
  const debouncedSearch = useDebouncedValue(search, 300)

  const shared = {
    search: debouncedSearch,
    mapelId: mapel || undefined,
    honorKosong: honor === 'kosong',
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    pageSize: PAGE_SIZE,
  }
  const mendatang = usePertemuanList({ ...shared, status: ['terjadwal'], urutan: 'asc', page: mendatangPage })
  const riwayat = usePertemuanList({
    ...shared,
    status: riwayatStatus === 'semua' ? ['selesai', 'batal'] : [riwayatStatus],
    urutan: 'desc',
    page: riwayatPage,
  })

  const filtered =
    Boolean(search.trim() || debouncedSearch.trim()) ||
    periode.preset !== 'semua' ||
    mapel !== '' ||
    honor !== 'semua'

  const resetPages = () => {
    setMendatangPage(1)
    setRiwayatPage(1)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Pertemuan</h1>
          <p className={styles.subtitle}>Kelola jadwal pertemuan tutor dan siswa di Bimbel.in.</p>
        </div>
        <Button className={styles.addButton} onClick={() => setFormOpen(true)}>
          <CalendarPlus />
          Tambah Pertemuan
        </Button>
      </header>

      <PertemuanFilters
        search={search}
        periode={periode}
        onSearchChange={(value) => {
          setSearch(value)
          resetPages()
        }}
        onPeriodeChange={(value) => {
          setPeriode(value)
          resetPages()
        }}
        mapel={mapel}
        onMapelChange={(value) => {
          setMapel(value)
          resetPages()
        }}
        honor={honor}
        onHonorChange={(value) => {
          changeParam('honor', value)
          resetPages()
        }}
      />

      <PertemuanSection
        title="Pertemuan Mendatang"
        description="Pertemuan yang sudah terjadwal, urut dari yang paling dekat."
        items={mendatang.pertemuan}
        search={debouncedSearch}
        total={mendatang.total}
        page={mendatangPage}
        pageSize={PAGE_SIZE}
        isPending={mendatang.isPending}
        errorMessage={mendatang.errorMessage}
        empty={
          filtered ? (
            'Tidak ada pertemuan mendatang.'
          ) : (
            <EmptyState
              image={ilustrasiJadwal}
              title="Belum ada jadwal pertemuan mendatang"
              description="Pilih 'Tambah Pertemuan' untuk membuat pertemuan"
            />
          )
        }
        getHref={toDetail}
        onPageChange={setMendatangPage}
      />

      <hr className={styles.divider} />

      <PertemuanSection
        title="Riwayat Pertemuan"
        description="Pertemuan yang sudah selesai atau dibatalkan, urut dari yang terbaru."
        action={
          <FilterDropdown
            label="Status"
            options={riwayatStatusOptions}
            value={riwayatStatus}
            onChange={(value) => {
              changeParam('riwayat', value)
              setRiwayatPage(1)
            }}
          />
        }
        items={riwayat.pertemuan}
        search={debouncedSearch}
        total={riwayat.total}
        page={riwayatPage}
        pageSize={PAGE_SIZE}
        isPending={riwayat.isPending}
        errorMessage={riwayat.errorMessage}
        empty={
          filtered || riwayatStatus !== 'semua' ? (
            'Belum ada riwayat pertemuan.'
          ) : (
            <EmptyState
              title="Tidak ada riwayat pertemuan"
              description="Riwayat akan muncul jika ada pertemuan yang sudah selesai atau dibatalkan"
            />
          )
        }
        getHref={toDetail}
        onPageChange={setRiwayatPage}
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Tambah Pertemuan"
        description="Atur jadwal pertemuan siswa dengan tutor."
      >
        <TambahPertemuanForm
          onCancel={() => setFormOpen(false)}
          onSuccess={(message, created) => {
            setFormOpen(false)
            toast.success(message)
            void navigate(`/owner/pertemuan/${created.id}`)
          }}
          onError={toast.error}
        />
      </Modal>
    </div>
  )
}
