import { Info } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { parseDigits } from '@/shared/lib/format'
import { Alert, Avatar, Input, Switch, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { KehadiranInput, PenilaianSiswa } from '../types'
import type { KehadiranErrors } from '../validation'
import penilaianStyles from './PertemuanPenilaian.module.css'
import tableStyles from './PertemuanTable.module.css'
import styles from './AbsensiPertemuan.module.css'

type AbsensiPertemuanProps = {
  siswa: PenilaianSiswa[]
  getAbsen: (siswa: PenilaianSiswa) => KehadiranInput
  onChange: (pertemuanSiswaId: string, absen: KehadiranInput) => void
  errors: KehadiranErrors
  editable: boolean
  mulaiPada: string | null
}

export function AbsensiPertemuan({ siswa, getAbsen, onChange, errors, editable, mulaiPada }: AbsensiPertemuanProps) {
  const disabled = !editable || mulaiPada !== null
  const adaHadir = siswa.some((item) => getAbsen(item).hadir)

  return (
    <div className={styles.section}>
      {editable && mulaiPada !== null && (
        <p className={styles.hint}>
          <Info aria-hidden="true" />
          Absensi bisa diisi mulai {mulaiPada}.
        </p>
      )}
      {!disabled && !adaHadir && (
        <Alert tone="warning">
          Tidak ada siswa yang hadir. Kalau memang tidak ada yang datang, batalkan pertemuannya.
        </Alert>
      )}

      <div className={styles.wrap}>
        <Table className={styles.table}>
          <THead>
            <Tr>
              <Th>Siswa</Th>
              <Th className={styles.durasi}>Durasi Tambahan</Th>
              <Th className={styles.kehadiran}>Kehadiran</Th>
            </Tr>
          </THead>
          <TBody>
            {siswa.map((item) => {
              const id = item.pertemuanSiswaId
              const absen = getAbsen(item)
              const durasiId = `durasi_tambahan_${id}`
              const error = absen.hadir ? errors[item.siswaId] : undefined
              return (
                <Tr key={id} className={styles.row}>
                  <Td className={styles.siswa}>
                    <span className={tableStyles.person}>
                      <Avatar nama={item.nama} size="sm" className={penilaianStyles.avatar} />
                      {item.nama}
                    </span>
                  </Td>
                  <Td className={styles.durasi}>
                    <FormField label="Durasi Tambahan" htmlFor={durasiId} error={error}>
                      <Input
                        id={durasiId}
                        className={styles.menit}
                        aria-label={`Durasi tambahan ${item.nama}`}
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="0"
                        suffix="menit"
                        disabled={disabled || !absen.hadir}
                        value={absen.hadir ? absen.durasiTambahan : '0'}
                        onChange={(e) => onChange(id, { ...absen, durasiTambahan: parseDigits(e.target.value, 4) })}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? fieldErrorId(durasiId) : undefined}
                      />
                    </FormField>
                  </Td>
                  <Td className={styles.kehadiran}>
                    <Switch
                      aria-label={`Kehadiran ${item.nama}`}
                      checked={absen.hadir}
                      disabled={disabled}
                      onChange={(hadir) => onChange(id, { ...absen, hadir })}
                    >
                      {absen.hadir ? 'Hadir' : 'Tidak hadir'}
                    </Switch>
                  </Td>
                </Tr>
              )
            })}
          </TBody>
        </Table>
      </div>
    </div>
  )
}
