import { useCallback, useRef, type ChangeEvent } from 'react'
import { Camera, Images, Trash2 } from 'lucide-react'
import { Button, IconButton } from '@/shared/ui'
import type { FotoDokumentasi } from '../types'
import penilaianStyles from './PertemuanPenilaian.module.css'
import styles from './DokumentasiPertemuan.module.css'

type DokumentasiPertemuanProps = {
  foto: FotoDokumentasi[]
  onAdd: (files: File[]) => void
  onRemove: (id: number) => void
}

export function DokumentasiPertemuan({ foto, onAdd, onRemove }: DokumentasiPertemuanProps) {
  const kameraRef = useRef<HTMLInputElement>(null)
  const galeriRef = useRef<HTMLInputElement>(null)

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length > 0) onAdd(files)
  }

  return (
    <div className={styles.dokumentasi}>
      <div className={styles.actions}>
        <Button variant="outline-primary" onClick={() => kameraRef.current?.click()}>
          <Camera />
          Ambil Foto
        </Button>
        <Button variant="outline-primary" onClick={() => galeriRef.current?.click()}>
          <Images />
          Pilih dari Galeri
        </Button>
      </div>
      <input ref={kameraRef} type="file" accept="image/*" capture="environment" hidden onChange={handleChange} />
      <input ref={galeriRef} type="file" accept="image/*" multiple hidden onChange={handleChange} />

      {foto.length === 0 ? (
        <p className={penilaianStyles.empty}>Belum ada foto dokumentasi.</p>
      ) : (
        <ul className={styles.grid}>
          {foto.map((item) => (
            <li key={item.id} className={styles.item}>
              <FotoPreview file={item.file} />
              <IconButton aria-label="Hapus foto" className={styles.remove} onClick={() => onRemove(item.id)}>
                <Trash2 />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function FotoPreview({ file }: { file: File }) {
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return
      const url = URL.createObjectURL(file)
      img.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  return <img ref={ref} alt={file.name} className={styles.foto} />
}
