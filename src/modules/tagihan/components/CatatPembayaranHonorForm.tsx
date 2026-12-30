import { useState, type FormEvent } from 'react'
import { formatBiaya, parseHonor } from '@/modules/pertemuan'
import { FormField } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { fieldErrorId, fieldHintId } from '@/shared/lib/form'
import { Button, Input, Textarea } from '@/shared/ui'
import { useBuktiPembayaran, useCatatPembayaranHonor } from '../hooks'
import { hariIniIso } from '../labels'
import type { HonorDetail } from '../types'
import { BuktiPembayaranField } from './BuktiPembayaranField'
import styles from './BuatTagihanForm.module.css'

type CatatPembayaranHonorFormProps = {
  honor: HonorDetail
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function CatatPembayaranHonorForm({ honor, onCancel, onSuccess, onError }: CatatPembayaranHonorFormProps) {
  const [hariIni] = useState(() => hariIniIso())
  const { submit, fieldErrors, clearFieldError, isPending } = useCatatPembayaranHonor(honor, hariIni, { onSuccess, onError })
  const [jumlah, setJumlah] = useState(String(honor.sisa))
  const [tanggalBayar, setTanggalBayar] = useState(hariIni)
  const [catatan, setCatatan] = useState('')
  const { bukti, error: buktiError, memproses, pilih, hapus } = useBuktiPembayaran()

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ jumlah, tanggalBayar, catatan, bukti })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField
          label="Jumlah"
          htmlFor="jumlah_pembayaran_honor"
          error={fieldErrors.jumlah}
          hint={`Sisa honor ${formatRupiah(honor.sisa)}`}
        >
          <Input
            id="jumlah_pembayaran_honor"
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
              fieldErrors.jumlah ? fieldErrorId('jumlah_pembayaran_honor') : fieldHintId('jumlah_pembayaran_honor')
            }
          />
        </FormField>

        <FormField label="Tanggal Bayar" htmlFor="tanggal_bayar_honor" error={fieldErrors.tanggalBayar}>
          <Input
            id="tanggal_bayar_honor"
            type="date"
            min={honor.tanggal}
            max={hariIni}
            value={tanggalBayar}
            onChange={(e) => {
              setTanggalBayar(e.target.value)
              clearFieldError('tanggalBayar')
            }}
            aria-invalid={fieldErrors.tanggalBayar ? true : undefined}
            aria-describedby={fieldErrors.tanggalBayar ? fieldErrorId('tanggal_bayar_honor') : undefined}
          />
        </FormField>

        <FormField label="Catatan (opsional)" htmlFor="catatan_pembayaran_honor">
          <Textarea id="catatan_pembayaran_honor" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </FormField>

        <BuktiPembayaranField
          id="bukti_pembayaran_honor"
          file={bukti}
          error={buktiError}
          memproses={memproses}
          disabled={isPending}
          onPilih={(file) => void pilih(file)}
          onHapus={hapus}
        />
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending} disabled={memproses}>
          {isPending ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}
