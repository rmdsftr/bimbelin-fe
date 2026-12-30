import { useEffect, useRef, useState } from 'react'
import { CameraOff, LoaderCircle, SwitchCamera } from 'lucide-react'
import { FotoPreview } from '@/shared/components'
import { useCamera } from '@/shared/hooks/useCamera'
import { cx } from '@/shared/lib/cx'
import { toast } from '@/shared/lib/toast'
import { Button, IconButton } from '@/shared/ui'
import type { FotoDokumentasi } from '../types'
import { FOTO_DOKUMENTASI_MAX } from '../validation'
import styles from './KameraDokumentasi.module.css'

type KameraDokumentasiProps = {
  foto: FotoDokumentasi[]
  jumlah: number
  memproses: boolean
  onJepret: (file: File) => void
  onPakaiKameraHp: () => void
  onClose: () => void
}

const KENDALA = {
  denied: {
    judul: 'Kamera belum diizinkan',
    pesan: 'Izinkan kamera untuk Bimbel.in di pengaturan browser, lalu coba lagi. Atau pakai aplikasi kamera HP.',
  },
  failed: {
    judul: 'Kamera tidak bisa dibuka',
    pesan: 'Coba lagi, atau pakai aplikasi kamera HP.',
  },
}

export function KameraDokumentasi({
  foto,
  jumlah,
  memproses,
  onJepret,
  onPakaiKameraHp,
  onClose,
}: KameraDokumentasiProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { video, status, mirrored, canFlip, flip, retry, takePhoto } = useCamera()
  const [jumlahAwal] = useState(foto.length)
  const [jepretan, setJepretan] = useState(0)
  const [menjepret, setMenjepret] = useState(false)
  const siap = status === 'ready'
  const penuh = jumlah >= FOTO_DOKUMENTASI_MAX
  const terakhir = foto.length > jumlahAwal ? foto[foto.length - 1] : null

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [])

  const jepret = async () => {
    setMenjepret(true)
    setJepretan((prev) => prev + 1)
    const file = await takePhoto()
    setMenjepret(false)
    if (file) onJepret(file)
    else toast.error('Foto gagal diambil, coba lagi')
  }

  const tutup = (
    <Button
      variant={terakhir ? 'secondary' : 'outline'}
      className={cx(!terakhir && styles.tutup)}
      onClick={onClose}
    >
      {terakhir ? 'Selesai' : 'Tutup'}
    </Button>
  )

  return (
    <dialog
      ref={dialog}
      className={styles.kamera}
      aria-label="Ambil foto dokumentasi"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={onClose}
    >
      {status === 'denied' || status === 'failed' ? (
        <>
          <div className={styles.atas}>{tutup}</div>
          <div className={styles.kendala}>
            <span className={styles.ikon} aria-hidden="true">
              <CameraOff />
            </span>
            <h2 className={styles.judul}>{KENDALA[status].judul}</h2>
            <p className={styles.pesan}>{KENDALA[status].pesan}</p>
            <div className={styles.pilihan}>
              <Button variant="secondary" onClick={onPakaiKameraHp}>
                Pakai Kamera HP
              </Button>
              <Button variant="outline-primary" onClick={retry}>
                Coba Lagi
              </Button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={styles.atas}>
            {siap && (
              <p className={styles.jumlah}>
                <strong>{jumlah}</strong> dari {FOTO_DOKUMENTASI_MAX} foto
              </p>
            )}
            {tutup}
          </div>

          <div className={cx(styles.bidik, !siap && styles.membuka, penuh && styles.penuh)}>
            <video ref={video} className={cx(styles.video, mirrored && styles.cermin)} muted playsInline />
            {jepretan > 0 && <span key={jepretan} className={styles.kilat} aria-hidden="true" />}
            {!siap ? (
              <p className={styles.menunggu} role="status">
                <LoaderCircle aria-hidden="true" />
                Membuka kamera...
              </p>
            ) : (
              penuh && <p className={styles.batas}>Maksimal {FOTO_DOKUMENTASI_MAX} foto per pertemuan</p>
            )}
          </div>

          <div className={styles.bawah}>
            {terakhir && <FotoPreview file={terakhir.file} className={styles.terakhir} />}
            <button
              type="button"
              className={cx(styles.jepret, (!siap || penuh) && styles.mati)}
              aria-label="Jepret"
              disabled={!siap || penuh || menjepret || memproses}
              onClick={() => void jepret()}
            />
            {(canFlip || !siap) && (
              <IconButton
                aria-label="Ganti kamera"
                className={cx(styles.balik, (!siap || penuh) && styles.mati)}
                disabled={!siap || penuh || menjepret}
                onClick={flip}
              >
                <SwitchCamera />
              </IconButton>
            )}
          </div>
        </>
      )}
    </dialog>
  )
}
