import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { ConfirmDialog, FilterDropdown, Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Input, Modal, Skeleton } from '@/shared/ui'
import { useMapelList, useMapelTutorList, useRemoveTutorMapel } from '../hooks'
import { mapelStatusOptions } from '../labels'
import type { MapelStatus, TutorMapelRemoval, TutorMapelResult } from '../types'
import { MapelTutorCard, MapelTutorCardSkeleton } from './MapelTutorCard'
import { TutorMapelForm } from './TutorMapelForm'
import styles from './TutorSection.module.css'

const PAGE_SIZE = 9

const notifyTutorAdded = ({ ditambahkan, sudahTerdaftar }: TutorMapelResult, mapel: string) => {
  if (ditambahkan === 0) toast.info(`Semua tutor yang dipilih sudah terdaftar di mapel ${mapel}`)
  else if (sudahTerdaftar > 0)
    toast.success(`${ditambahkan} tutor berhasil ditambahkan ke mapel ${mapel}, ${sudahTerdaftar} sudah terdaftar`)
  else toast.success(`${ditambahkan} tutor berhasil ditambahkan ke mapel ${mapel}`)
}

type TutorSectionProps = {
  mapelId?: string
  status: MapelStatus
  onMapelChange: (mapelId: string | undefined) => void
  onStatusChange: (status: MapelStatus) => void
}

export function TutorSection({ mapelId, status, onMapelChange, onStatusChange }: TutorSectionProps) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const [removing, setRemoving] = useState<TutorMapelRemoval | null>(null)
  const closeRemove = () => setRemoving(null)
  const { remove, isPending: isRemoving } = useRemoveTutorMapel({
    onSuccess: ({ mapel, tutor }) => {
      closeRemove()
      toast.success(`${tutor.nama} berhasil dihapus dari tutor mapel ${mapel.nama}`)
    },
    onError: toast.error,
  })
  const debouncedSearch = useDebouncedValue(search, 300)
  const { mapel: mapelList, isPending: mapelLoading } = useMapelList()
  const mapelOptions = [
    { value: '', label: 'Semua' },
    ...mapelList.map((item) => ({ value: item.id, label: item.nama })),
  ]
  const { mapel, total, isPending, errorMessage } = useMapelTutorList({
    search: debouncedSearch,
    mapelId,
    status,
    page,
    pageSize: PAGE_SIZE,
  })

  return (
    <section className={styles.section} aria-labelledby="tutor-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="tutor-title" className={styles.title}>
            Tutor
          </h2>
          <p className={styles.description}>Tutor yang mengajar setiap mata pelajaran.</p>
        </div>
        <Button className={styles.addButton} onClick={() => setFormOpen(true)}>
          <Plus />
          Tambah Tutor
        </Button>
      </header>

      <div className={styles.filters}>
        <Input
          type="search"
          className={styles.search}
          prefix={<Search />}
          placeholder="Cari mapel atau tutor…"
          aria-label="Cari mapel atau tutor"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
        <div className={styles.dropdowns}>
          {mapelLoading ? (
            <span className={styles.chipSkeleton}>
              <Skeleton height="var(--control-height)" className={styles.pill} />
            </span>
          ) : (
            <FilterDropdown
              label="Mapel"
              options={mapelOptions}
              value={mapelId ?? ''}
              onChange={(value) => {
                onMapelChange(value || undefined)
                setPage(1)
              }}
            />
          )}
          <FilterDropdown
            label="Status"
            options={mapelStatusOptions}
            value={status}
            onChange={(value) => {
              onStatusChange(value)
              setPage(1)
            }}
          />
        </div>
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={styles.grid}>
          {Array.from({ length: 6 }, (_, i) => (
            <MapelTutorCardSkeleton key={i} />
          ))}
        </div>
      ) : mapel.length === 0 ? (
        <p className={styles.empty}>{debouncedSearch.trim() || mapelId || status !== 'aktif' ? 'Tidak ada mapel yang cocok' : 'Belum ada tutor'}</p>
      ) : (
        <>
          <div className={styles.grid}>
            {mapel.map((item) => (
              <MapelTutorCard key={item.id} mapel={item} onRemove={(tutor) => setRemoving({ mapel: item, tutor })} />
            ))}
          </div>
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={removing !== null}
        title={`Hapus ${removing?.tutor.nama ?? ''} dari tutor mapel ${removing?.mapel.nama ?? ''}?`}
        description="Tutor ini tidak lagi tercatat mengajar mata pelajaran tersebut."
        confirmLabel="Hapus"
        tone="danger"
        loading={isRemoving}
        onConfirm={() => removing && remove(removing)}
        onClose={closeRemove}
      />

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Tambah Tutor"
        description="Pilih mata pelajaran dan tutor yang mengajarnya."
      >
        <TutorMapelForm
          mapel={mapelList}
          mapelLoading={mapelLoading}
          onCancel={closeForm}
          onSuccess={(result, mapel) => {
            closeForm()
            notifyTutorAdded(result, mapel)
          }}
          onError={toast.error}
        />
      </Modal>
    </section>
  )
}
