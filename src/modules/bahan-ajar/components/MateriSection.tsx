import { useState } from 'react'
import { Info, Plus } from 'lucide-react'
import ilustrasiMateri from '@/assets/empty2.png'
import { ConfirmDialog, EmptyState, Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Modal } from '@/shared/ui'
import {
  useDeleteMateri,
  useJenjangList,
  useMapelList,
  useMateriList,
  useReorderMateri,
} from '../hooks'
import type { MapelRef, Materi, MateriFilter, MateriStatus } from '../types'
import { MateriFilters } from './MateriFilters'
import { MateriForm } from './MateriForm'
import { MateriList } from './MateriList'
import styles from './MateriSection.module.css'

const SEMUA = 'semua'
const PAGE_SIZE = 10

type FormState = { editing: Materi | null } | null

type MateriSectionProps = {
  mapelId?: string
  status: MateriStatus
  mapelOptions?: { mapel: MapelRef[]; isPending: boolean }
  onMapelChange: (mapelId: string | undefined) => void
  onStatusChange?: (status: MateriStatus) => void
}

export function MateriSection({
  mapelId: mapelParam,
  status,
  mapelOptions,
  onMapelChange,
  onStatusChange,
}: MateriSectionProps) {
  const [search, setSearch] = useState('')
  const [jenjang, setJenjang] = useState<string>(SEMUA)
  const mapelId = mapelParam ?? SEMUA
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search, 300)
  const [form, setForm] = useState<FormState>(null)
  const [deleting, setDeleting] = useState<Materi | null>(null)
  const closeForm = () => setForm(null)
  const closeDelete = () => setDeleting(null)

  const { jenjang: jenjangList, isPending: isJenjangPending } = useJenjangList()
  const { mapel: mapelList, isPending: isMapelPending } = useMapelList()
  const filterMapelList = mapelOptions?.mapel ?? mapelList
  const isFilterMapelPending = mapelOptions?.isPending ?? isMapelPending
  const formMapelList = mapelOptions
    ? mapelOptions.mapel.map((item) => ({ ...item, status: 'aktif' as const }))
    : mapelList

  const filterJenjang = jenjang === SEMUA ? undefined : jenjang
  const filterMapel = mapelId === SEMUA ? undefined : filterMapelList.find((item) => item.id === mapelId)?.nama
  const groupSelected = Boolean(filterJenjang && filterMapel)
  const showAll = groupSelected && !debouncedSearch.trim()

  const filter: MateriFilter = {
    search: debouncedSearch,
    jenjang: filterJenjang,
    mapel: filterMapel,
    status,
    ...(showAll ? { page: 1, pageSize: PAGE_SIZE, all: true } : { page, pageSize: PAGE_SIZE }),
  }
  const { materi, total, isPending, errorMessage } = useMateriList(
    filter,
    mapelId === SEMUA || !isFilterMapelPending,
  )

  const searching = Boolean(search.trim() || debouncedSearch.trim())
  const sortable = groupSelected && !searching
  const filtered = searching || jenjang !== SEMUA || mapelId !== SEMUA || status !== 'aktif'

  const belumAda = (
    <EmptyState
      image={ilustrasiMateri}
      title="Belum ada materi pembelajaran"
      description={
        mapelOptions
          ? "Pilih 'Tambah Materi' untuk membuat materi pembelajaran baru"
          : "Pilih 'Tambah Materi' dan pastikan udah bikin data master mata pelajarannya ya"
      }
    />
  )

  const { reorder } = useReorderMateri(filter, {
    onSuccess: (message) => toast.success(message),
    onError: toast.error,
  })

  const { remove, isPending: isDeleting } = useDeleteMateri({
    onSuccess: (message) => {
      closeDelete()
      toast.success(message)
    },
    onError: toast.error,
  })

  const editing = form?.editing ?? null
  const jenjangLevels = jenjangList.map((item) => item.jenjang)

  return (
    <section className={styles.section} aria-labelledby="materi-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="materi-title" className={styles.title}>
            Materi Pembelajaran
          </h2>
          <p className={styles.description}>
            Kelola topik untuk tiap jenjang dan mata pelajaran.
          </p>
        </div>
        <Button className={styles.addButton} onClick={() => setForm({ editing: null })}>
          <Plus />
          Tambah Materi
        </Button>
      </header>

      <MateriFilters
        search={search}
        jenjang={jenjang}
        mapelId={mapelId}
        status={status}
        jenjangOptions={[
          { value: SEMUA, label: 'Semua' },
          ...jenjangLevels.map((level) => ({ value: level, label: level })),
        ]}
        mapelOptions={[
          { value: SEMUA, label: 'Semua' },
          ...filterMapelList.map((item) => ({ value: item.id, label: item.nama })),
        ]}
        jenjangLoading={isJenjangPending}
        mapelLoading={isFilterMapelPending}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        onJenjangChange={(value) => {
          setJenjang(value)
          setPage(1)
        }}
        onMapelChange={(value) => {
          onMapelChange(value === SEMUA ? undefined : value)
          setPage(1)
        }}
        onStatusChange={
          onStatusChange &&
          ((value) => {
            onStatusChange(value)
            setPage(1)
          })
        }
      />

      {!sortable && materi.length > 1 && (
        <p className={styles.hint}>
          <Info aria-hidden="true" />
          {groupSelected
            ? 'Kosongkan pencarian untuk mengubah urutan.'
            : 'Pilih jenjang dan mapel untuk mengubah urutan.'}
        </p>
      )}

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : (
        <MateriList
          items={materi}
          isPending={isPending}
          sortable={sortable}
          empty={filtered ? 'Tidak ada materi yang cocok' : belumAda}
          onEdit={(item) => setForm({ editing: item })}
          onDelete={setDeleting}
          onReorder={reorder}
        />
      )}

      {!errorMessage && !showAll && total > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}

      <Modal
        open={form !== null}
        onClose={closeForm}
        title={editing ? 'Edit Materi' : 'Tambah Materi'}
        description={editing ? `Perbarui data materi ${editing.topik}.` : 'Isi data materi.'}
      >
        <MateriForm
          key={editing?.id ?? 'new'}
          editing={editing}
          jenjangList={jenjangList}
          jenjangLoading={isJenjangPending}
          mapelLoading={isFilterMapelPending}
          mapel={formMapelList}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus materi ${deleting?.topik ?? ''}?`}
        description="Materi akan dihapus dan tidak dapat dikembalikan."
        confirmLabel="Hapus"
        tone="danger"
        loading={isDeleting}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </section>
  )
}
