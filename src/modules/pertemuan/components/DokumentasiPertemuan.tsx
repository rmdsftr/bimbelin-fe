import { useCallback, useRef, useState, type ChangeEvent } from 'react'
import { Camera, Check, ImagePlus, Images, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/shared/components'
import { toast } from '@/shared/lib/toast'
import { Button, IconButton, Modal } from '@/shared/ui'
import { useHapusDokumentasi, useMuatUlangDetail } from '../hooks'
import { formatTanggalWaktu } from '../labels'
import type { Dokumentasi, FotoDokumentasi } from '../types'
import { KETERANGAN_DOKUMENTASI_MAX } from '../validation'
import styles from './DokumentasiPertemuan.module.css'

type DokumentasiPertemuanProps = {
  pertemuanId: string
  dokumentasi: Dokumentasi[]
  foto: FotoDokumentasi[]
  onAdd: (files: File[]) => void
  onRemove: (id: number) => void
  onKeteranganChange: (id: number, keterangan: string) => void
  editable: boolean
  uploading: boolean
}

const judulFoto = (item: Dokumentasi, index: number) => item.keterangan || `Foto ke-${index + 1}`

export function DokumentasiPertemuan({
  pertemuanId,
  dokumentasi,
  foto,
  onAdd,
  onRemove,
  onKeteranganChange,
  editable,
  uploading,
}: DokumentasiPertemuanProps) {
  const kameraRef = useRef<HTMLInputElement>(null)
  const galeriRef = useRef<HTMLInputElement>(null)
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
  const ambilFoto = () => kameraRef.current?.click()
  const pilihGaleri = () => galeriRef.current?.click()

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
      <input ref={galeriRef} type="file" accept="image/*" multiple hidden onChange={handleChange} />

      {dokumentasi.length === 0 && foto.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <ImagePlus />
          </span>
          <p className={styles.emptyText}>Belum ada foto dokumentasi.</p>
          {editable && (
            <div className={styles.actions}>
              <Button variant="outline-primary" onClick={ambilFoto}>
                <Camera />
                Ambil Foto
              </Button>
              <Button variant="outline-primary" onClick={pilihGaleri}>
                <Images />
                Pilih dari Galeri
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
          {editable && (
            <li className={styles.addTile}>
              <button type="button" className={styles.addAction} disabled={uploading} onClick={ambilFoto}>
                <Camera aria-hidden="true" />
                Ambil Foto
              </button>
              <button type="button" className={styles.addAction} disabled={uploading} onClick={pilihGaleri}>
                <Images aria-hidden="true" />
                Pilih dari Galeri
              </button>
            </li>
          )}
        </ul>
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

function FotoPreview({ file, className }: { file: File; className: string }) {
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return
      const url = URL.createObjectURL(file)
      img.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  return <img ref={ref} alt={file.name} className={className} />
}
