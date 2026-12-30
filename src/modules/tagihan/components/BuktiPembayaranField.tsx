import { useRef, type ChangeEvent } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { FormField, FotoPreview } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Button, IconButton } from '@/shared/ui'
import styles from './BuktiPembayaranField.module.css'

type BuktiPembayaranFieldProps = {
  id: string
  file: File | null
  error?: string
  memproses: boolean
  disabled: boolean
  onPilih: (file: File) => void
  onHapus: () => void
}

export function BuktiPembayaranField({
  id,
  file,
  error,
  memproses,
  disabled,
  onPilih,
  onHapus,
}: BuktiPembayaranFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const buka = () => inputRef.current?.click()

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const dipilih = e.target.files?.[0]
    e.target.value = ''
    if (dipilih) onPilih(dipilih)
  }

  return (
    <FormField label="Bukti Pembayaran (opsional)" htmlFor={id} error={error}>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleChange} />
      {file ? (
        <div className={styles.terpilih}>
          <FotoPreview file={file} className={styles.foto} />
          <span className={styles.nama}>{file.name}</span>
          <Button
            id={id}
            variant="outline-primary"
            className={styles.ganti}
            loading={memproses}
            disabled={disabled}
            onClick={buka}
          >
            Ganti
          </Button>
          <IconButton
            aria-label="Hapus foto"
            className={styles.hapus}
            disabled={disabled || memproses}
            onClick={onHapus}
          >
            <Trash2 />
          </IconButton>
        </div>
      ) : (
        <button
          type="button"
          id={id}
          className={styles.pilih}
          disabled={disabled || memproses}
          aria-busy={memproses || undefined}
          aria-describedby={error ? fieldErrorId(id) : undefined}
          onClick={buka}
        >
          <ImagePlus aria-hidden="true" />
          Pilih Foto
        </button>
      )}
    </FormField>
  )
}
