import { useState, type FormEvent } from 'react'
import { formatBiaya, parseHonor } from '@/modules/pertemuan'
import { FormField } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, Textarea } from '@/shared/ui'
import { useCatatPembayaran } from '../hooks'
import { hariIniIso } from '../labels'
import type { TagihanDetail } from '../types'
import styles from './BuatTagihanForm.module.css'

type CatatPembayaranFormProps = {
  tagihan: TagihanDetail
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function CatatPembayaranForm({ tagihan, onCancel, onSuccess, onError }: CatatPembayaranFormProps) {
  const [hariIni] = useState(() => hariIniIso())
  const { submit, fieldErrors, clearFieldError, isPending } = useCatatPembayaran(tagihan, hariIni, { onSuccess, onError })
  const [jumlah, setJumlah] = useState(String(tagihan.sisa))
  const [tanggalBayar, setTanggalBayar] = useState(hariIni)
  const [catatan, setCatatan] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ jumlah, tanggalBayar, catatan })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField
          label="Jumlah"
          htmlFor="jumlah_pembayaran"
          error={fieldErrors.jumlah}
          hint={`Sisa tagihan ${formatRupiah(tagihan.sisa)}`}
        >
          <Input
            id="jumlah_pembayaran"
            prefix={<span className={styles.affixText}>Rp</span>}
            placeholder="0"
            inputMode="decimal"
            autoComplete="off"
            value={formatBiaya(jumlah)}
            onChange={(e) => {
              setJumlah(parseHonor(e.target.value))
              clearFieldError('jumlah')
            }}
            aria-invalid={fieldErrors.jumlah ? true : undefined}
            aria-describedby={
              fieldErrors.jumlah ? fieldErrorId('jumlah_pembayaran') : fieldHintId('jumlah_pembayaran')
            }
          />
        </FormField>

        <FormField label="Tanggal Bayar" htmlFor="tanggal_bayar" error={fieldErrors.tanggalBayar}>
          <Input
            id="tanggal_bayar"
            type="date"
            min={tagihan.tanggal}
            max={hariIni}
            value={tanggalBayar}
            onChange={(e) => {
              setTanggalBayar(e.target.value)
              clearFieldError('tanggalBayar')
            }}
            aria-invalid={fieldErrors.tanggalBayar ? true : undefined}
            aria-describedby={fieldErrors.tanggalBayar ? fieldErrorId('tanggal_bayar') : undefined}
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_pembayaran">
          <Textarea id="catatan_pembayaran" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </FormField>
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending}>
          {isPending ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}
