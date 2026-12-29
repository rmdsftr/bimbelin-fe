import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, Check, Clock, ImagePlus, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { isCameraSupported } from '@/shared/hooks/useCamera'
import { toast } from '@/shared/lib/toast'
import { Button, IconButton, Modal } from '@/shared/ui'
import { useHapusDokumentasi, useMuatUlangDetail } from '../hooks'
import { formatTanggalWaktu } from '../labels'
import type { Dokumentasi, FotoDokumentasi } from '../types'
import { KETERANGAN_DOKUMENTASI_MAX } from '../validation'
import { FotoPreview } from './FotoPreview'
import { KameraDokumentasi } from './KameraDokumentasi'
import styles from './DokumentasiPertemuan.module.css'

type DokumentasiPertemuanProps = {
  pertemuanId: string
  dokumentasi: Dokumentasi[]
  foto: FotoDokumentasi[]
  onAdd: (files: File[]) => void
  onRemove: (id: number) => void
  onKeteranganChange: (id: number, keterangan: string) => void
  editable: boolean
  mulaiPada: string | null
  bisaAmbilFoto: boolean
  memprosesFoto: boolean
  uploading: boolean
}

const KHUSUS_HP = 'Foto dokumentasi hanya bisa diambil dari HP.'

const judulFoto = (item: Dokumentasi, index: number) => item.keterangan || `Foto ke-${index + 1}`

export function DokumentasiPertemuan({
  pertemuanId,
  dokumentasi,
  foto,
  onAdd,
  onRemove,
  onKeteranganChange,
  editable,
  mulaiPada,
  bisaAmbilFoto,
  memprosesFoto,
  uploading,
}: DokumentasiPertemuanProps) {
  const kameraRef = useRef<HTMLInputElement>(null)
  const [kameraTerbuka, setKameraTerbuka] = useState(false)
  const [viewing, setViewing] = useState<string | number | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const muatUlang = useMuatUlangDetail(pertemuanId)
  const { remove, isPending: removing } = useHapusDokumentasi(pertemuanId, {
    onSuccess: (message) => {
      setDeleting(null)
      toast.success(message)
    },
    onError: toast.error,
  })
  const pakaiKameraHp = () => {
    setKameraTerbuka(false)
    kameraRef.current?.click()
  }
  const ambilFoto = () => (isCameraSupported() ? setKameraTerbuka(true) : pakaiKameraHp())
  const belumMulai = editable && mulaiPada !== null
  const bisaTambah = editable && !belumMulai && bisaAmbilFoto

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length > 0) onAdd(files)
  }

  const viewingIndex = dokumentasi.findIndex((item) => item.id === viewing)
  const viewingServer = viewingIndex === -1 ? null : dokumentasi[viewingIndex]
  const viewingLokal = foto.find((item) => item.id === viewing) ?? null

  return (
    <div>
      <input ref={kameraRef} type="file" accept="image/*" capture="environment" hidden onChange={handleChange} />

      {dokumentasi.length === 0 && foto.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">
            {belumMulai ? <Clock /> : <ImagePlus />}
          </span>
          <p className={styles.emptyText}>
            {belumMulai ? `Foto bisa diambil mulai ${mulaiPada}.` : 'Belum ada foto dokumentasi.'}
          </p>
          {editable && !bisaAmbilFoto && <p className={styles.emptyText}>{KHUSUS_HP}</p>}
          {bisaTambah && (
            <div className={styles.actions}>
              <Button variant="outline-primary" loading={memprosesFoto} onClick={ambilFoto}>
                <Camera />
                Ambil Foto
              </Button>
            </div>
          )}
        </div>
      ) : (
        <ul className={styles.grid}>
          {dokumentasi.map((item, index) => (
            <li key={item.id} className={styles.tile}>
              <div className={styles.item}>
                <button type="button" className={styles.open} onClick={() => setViewing(item.id)}>
                  <FotoServer url={item.url} alt={judulFoto(item, index)} className={styles.foto} onExpired={muatUlang} />
                </button>
                <span className={styles.saved} aria-hidden="true">
                  <Check />
                </span>
                {editable && (
                  <IconButton
                    aria-label="Hapus foto"
                    className={styles.remove}
                    disabled={uploading}
                    onClick={() => setDeleting(item.id)}
                  >
                    <Trash2 />
                  </IconButton>
                )}
              </div>
              {item.keterangan && (
                <div className={styles.caption}>
                  <p className={styles.keterangan}>{item.keterangan}</p>
                </div>
              )}
            </li>
          ))}
          {foto.map((item) => {
            return (
              <li key={item.id} className={styles.tile}>
                <div className={styles.item}>
                  <button type="button" className={styles.open} onClick={() => setViewing(item.id)}>
                    <FotoPreview file={item.file} className={styles.foto} />
                  </button>
                  <IconButton
                    aria-label="Hapus foto"
                    className={styles.remove}
                    disabled={uploading}
                    onClick={() => onRemove(item.id)}
                  >
                    <Trash2 />
                  </IconButton>
                </div>
                <div className={styles.caption}>
                  <textarea
                    rows={2}
                    className={styles.captionInput}
                    aria-label="Tambahkan keterangan"
                    placeholder="Tambahkan keterangan"
                    maxLength={KETERANGAN_DOKUMENTASI_MAX}
                    value={item.keterangan}
                    disabled={uploading}
                    onChange={(e) => onKeteranganChange(item.id, e.target.value)}
                  />
                  {item.ditolak && <p className={styles.ditolak}>{item.ditolak}</p>}
                </div>
              </li>
            )
          })}
          {bisaTambah && (
            <li className={styles.addTile}>
              <button
                type="button"
                className={styles.addAction}
                disabled={uploading || memprosesFoto}
                onClick={ambilFoto}
              >
                <Camera aria-hidden="true" />
                Ambil Foto
              </button>
            </li>
          )}
        </ul>
      )}

      {editable && !bisaAmbilFoto && dokumentasi.length + foto.length > 0 && (
        <p className={styles.catatan}>{KHUSUS_HP}</p>
      )}

      {kameraTerbuka && bisaTambah && (
        <KameraDokumentasi
          foto={foto}
          jumlah={dokumentasi.length + foto.filter((item) => !item.ditolak).length}
          memproses={memprosesFoto}
          onJepret={(file) => onAdd([file])}
          onPakaiKameraHp={pakaiKameraHp}
          onClose={() => setKameraTerbuka(false)}
        />
      )}

      <Modal
        open={viewingServer !== null || viewingLokal !== null}
        onClose={() => setViewing(null)}
        title={viewingServer ? judulFoto(viewingServer, viewingIndex) : (viewingLokal?.file.name ?? '')}
        description={
          viewingServer
            ? `Diupload oleh ${viewingServer.pengunggah} · ${formatTanggalWaktu(viewingServer.createdAt)}`
            : undefined
        }
        size="lg"
      >
        {viewingServer && (
          <FotoServer
            url={viewingServer.url}
            alt={judulFoto(viewingServer, viewingIndex)}
            className={styles.viewer}
            onExpired={muatUlang}
          />
        )}
        {viewingLokal && <FotoPreview file={viewingLokal.file} className={styles.viewer} />}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Hapus foto dokumentasi?"
        description="Foto akan dihapus dari penyimpanan aplikasi"
        confirmLabel="Hapus"
        tone="danger"
        loading={removing}
        onConfirm={() => deleting && remove(deleting)}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}

function FotoServer({
  url,
  alt,
  className,
  onExpired,
}: {
  url: string
  alt: string
  className: string
  onExpired: () => void
}) {
  const retried = useRef(false)

  return (
    <img
      src={url}
      alt={alt}
      className={className}
      onLoad={() => {
        retried.current = false
      }}
      onError={() => {
        if (retried.current) return
        retried.current = true
        onExpired()
      }}
    />
  )
}
