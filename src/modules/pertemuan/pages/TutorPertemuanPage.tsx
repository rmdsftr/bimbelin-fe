import { useState } from 'react'
import { useNavigate } from 'react-router'
import { CalendarPlus } from 'lucide-react'
import ilustrasiJadwal from '@/assets/empty3.png'
import { useSession } from '@/modules/users'
import { EmptyState, FilterDropdown } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { toast } from '@/shared/lib/toast'
import { Button, Modal } from '@/shared/ui'
import { PertemuanFilters } from '../components/PertemuanFilters'
import { PertemuanSection } from '../components/PertemuanSection'
import { TutorTambahPertemuanForm } from '../components/TutorTambahPertemuanForm'
import { usePertemuanTutorList } from '../hooks'
import type { Pertemuan } from '../types'
import { riwayatStatusOptions, toPeriodeRange, type PeriodeFilter, type RiwayatStatusFilter } from '../labels'
import styles from './PertemuanPage.module.css'

const PAGE_SIZE = 6

const toDetail = (item: Pertemuan) => `/tutor/pertemuan/${item.id}`

export function TutorPertemuanPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [periode, setPeriode] = useState<PeriodeFilter>({ preset: 'semua' })
  const [riwayatStatus, setRiwayatStatus] = useState<RiwayatStatusFilter>('semua')
  const [mendatangPage, setMendatangPage] = useState(1)
  const [riwayatPage, setRiwayatPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const { user } = useSession()
  const tutorId = user?.id ?? ''
  const range = toPeriodeRange(periode)
  const debouncedSearch = useDebouncedValue(search, 300)

  const shared = {
    search: debouncedSearch,
    tanggalDari: range.dari,
    tanggalSampai: range.sampai,
    pageSize: PAGE_SIZE,
  }
  const mendatang = usePertemuanTutorList(tutorId, {
    ...shared,
    status: ['terjadwal'],
    urutan: 'asc',
    page: mendatangPage,
  })
  const riwayat = usePertemuanTutorList(tutorId, {
    ...shared,
    status: riwayatStatus === 'semua' ? ['selesai', 'batal'] : [riwayatStatus],
    urutan: 'desc',
    page: riwayatPage,
  })

  const filtered = Boolean(search.trim() || debouncedSearch.trim()) || periode.preset !== 'semua'

  const resetPages = () => {
    setMendatangPage(1)
    setRiwayatPage(1)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Pertemuan</h1>
          <p className={styles.subtitle}>Jadwal pertemuan kamu dengan siswa.</p>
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
              title="Tidak ada jadwal pertemuan mendatang"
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
              setRiwayatStatus(value)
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
              title="Belum ada riwayat pertemuan"
              description="Riwayat akan muncul jika ada pertemuan kamu yang udah selesai atau dibatalkan"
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
        description="Atur jadwal pertemuan kamu dengan siswa."
      >
        <TutorTambahPertemuanForm
          tutorId={tutorId}
          isOwner={user?.role === 'owner'}
          onCancel={() => setFormOpen(false)}
          onSuccess={(message, created) => {
            setFormOpen(false)
            toast.success(message)
            void navigate(`/tutor/pertemuan/${created.id}`)
          }}
          onError={toast.error}
        />
      </Modal>
    </div>
  )
}
