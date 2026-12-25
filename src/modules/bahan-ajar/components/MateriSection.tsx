import { useState } from 'react'
import { Info, Plus } from 'lucide-react'
import { ConfirmDialog, Pagination } from '@/shared/components'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { toast } from '@/shared/lib/toast'
import { Alert, Button, Modal } from '@/shared/ui'
import {
  useDeleteMateri,
  useJenjangList,
  useMapelList,
  useMateriList,
  useReorderMateri,
  useReorderTujuan,
} from '../hooks'
import type { Materi, MateriFilter, MateriStatus } from '../types'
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
  onMapelChange: (mapelId: string | undefined) => void
  onStatusChange?: (status: MateriStatus) => void
}

export function MateriSection({ mapelId: mapelParam, status, onMapelChange, onStatusChange }: MateriSectionProps) {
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

  const filterJenjang = jenjang === SEMUA ? undefined : jenjang
  const filterMapel = mapelId === SEMUA ? undefined : mapelList.find((item) => item.id === mapelId)?.nama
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
    mapelId === SEMUA || !isMapelPending,
  )

  const searching = Boolean(search.trim() || debouncedSearch.trim())
  const sortable = groupSelected && !searching
  const filtered = searching || jenjang !== SEMUA || mapelId !== SEMUA

  const { reorder } = useReorderMateri(filter, {
    onSuccess: () => toast.success('Urutan materi diperbarui'),
    onError: toast.error,
  })

  const { reorderTujuan } = useReorderTujuan(filter, {
    onSuccess: () => toast.success('Urutan tujuan materi diperbarui'),
    onError: toast.error,
  })

  const { remove, isPending: isDeleting } = useDeleteMateri({
    onSuccess: (item) => {
      closeDelete()
      toast.success(`Materi ${item.topik} berhasil dihapus`)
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
            Kelola topik dan tujuan materi untuk tiap jenjang dan mata pelajaran.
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
          ...mapelList.map((item) => ({ value: item.id, label: item.nama })),
        ]}
        jenjangLoading={isJenjangPending}
        mapelLoading={isMapelPending}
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
          emptyText={filtered ? 'Tidak ada materi yang cocok' : 'Belum ada materi'}
          onEdit={(item) => setForm({ editing: item })}
          onDelete={setDeleting}
          onReorderTujuan={reorderTujuan}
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
        description={
          editing ? `Perbarui data materi ${editing.topik}.` : 'Isi data materi beserta tujuan pembelajarannya.'
        }
      >
        <MateriForm
          key={editing?.id ?? 'new'}
          editing={editing}
          jenjangList={jenjangList}
          jenjangLoading={isJenjangPending}
          mapelLoading={isMapelPending}
          mapel={mapelList}
          onCancel={closeForm}
          onSuccess={(topik) => {
            closeForm()
            toast.success(editing ? `Materi ${topik} berhasil diperbarui` : `Materi ${topik} berhasil ditambahkan`)
          }}
          onError={toast.error}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus materi ${deleting?.topik ?? ''}?`}
        description="Materi beserta tujuan materinya akan dihapus dan tidak dapat dikembalikan."
        confirmLabel="Hapus"
        tone="danger"
        loading={isDeleting}
        onConfirm={() => deleting && remove(deleting)}
        onClose={closeDelete}
      />
    </section>
  )
}
