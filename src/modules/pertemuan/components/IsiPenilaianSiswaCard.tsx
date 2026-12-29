import { useState, type FormEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { FormField } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { fieldErrorId } from '@/shared/lib/form'
import { parseDigits } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Avatar, Badge, Button, Input, Textarea } from '@/shared/ui'
import { useIsiPenilaian } from '../hooks'
import type { IsiPenilaianInput, PenilaianSiswa, PenilaianTutor } from '../types'
import penilaianStyles from './PertemuanPenilaian.module.css'
import styles from './IsiPenilaianSiswaCard.module.css'

type IsiPenilaianSiswaCardProps = {
  pertemuanId: string
  siswa: PenilaianSiswa
  penilaian: PenilaianTutor | null
  editable: boolean
  readOnly: boolean
  open: boolean
  onToggle: () => void
  filled: boolean
  onSaved: (penilaian: PenilaianTutor | undefined) => void
}

export function IsiPenilaianSiswaCard({
  pertemuanId,
  siswa,
  penilaian,
  editable,
  readOnly,
  open,
  onToggle,
  filled,
  onSaved,
}: IsiPenilaianSiswaCardProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useIsiPenilaian(pertemuanId, penilaian?.id ?? null, {
    onSuccess: (message, saved) => {
      toast.success(message)
      onSaved(saved)
    },
    onError: toast.error,
  })
  const [komponen, setKomponen] = useState<IsiPenilaianInput['komponen']>(() =>
    (penilaian?.komponen ?? []).map((item) => ({
      id: item.id,
      capaianSiswa: item.capaianSiswa ?? '',
      nilai: item.nilai ?? '',
    })),
  )
  const [catatan, setCatatan] = useState(penilaian?.catatanTutor ?? '')
  const panelId = `selesai-${siswa.pertemuanSiswaId}-penilaian`
  const catatanId = `catatan_tutor_${siswa.pertemuanSiswaId}`

  const updateKomponen = (id: string, patch: Partial<IsiPenilaianInput['komponen'][number]>) =>
    setKomponen((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submit({ catatan, komponen })
  }

  return (
    <article className={cx(penilaianStyles.card, open && penilaianStyles.expanded)}>
      <div className={styles.header}>
        <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          <Avatar nama={siswa.nama} className={penilaianStyles.avatar} />
          <span className={penilaianStyles.nama}>{siswa.nama}</span>
          {filled && (
            <span className={styles.saved} aria-hidden="true">
              <Check />
            </span>
          )}
        </button>
        <ChevronDown className={cx(penilaianStyles.chevron, styles.chevron)} aria-hidden="true" />
      </div>

      <div id={panelId} className={cx(penilaianStyles.body, styles.panel)} hidden={!open}>
        {!editable ? (
          <p className={penilaianStyles.komponenEmpty}>Belum ada komponen penilaian.</p>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {penilaian === null || penilaian.komponen.length === 0 ? (
              <p className={penilaianStyles.komponenEmpty}>
                Belum ada komponen penilaian.{!readOnly && ' Buat dulu di tab Komponen Penilaian.'}
              </p>
            ) : (
              <div className={styles.rubrik}>
                <div className={styles.rubrikHead} aria-hidden="true">
                  <span>Komponen</span>
                  <span>Capaian Siswa</span>
                  <span>Nilai</span>
                </div>
                <ol className={styles.rubrikList}>
                  {penilaian.komponen.map((item, index) => {
                    const value = komponen.find((entry) => entry.id === item.id)
                    const capaianId = `capaian_${item.id}`
                    const nilaiId = `nilai_${item.id}`
                    const error = fieldErrors.nilai[item.id]
                    return (
                      <li key={item.id} className={styles.row}>
                        <div className={styles.komponen}>
                          <span className={penilaianStyles.urutan} aria-label={`Komponen ${index + 1}`}>
                            {index + 1}
                          </span>
                          <span className={styles.komponenInfo}>
                            <span className={penilaianStyles.komponenTeks}>{item.komponen}</span>
                            <Badge>{item.topikMateri}</Badge>
                          </span>
                        </div>
                        <div className={styles.cell}>
                          <FormField label="Capaian Siswa" htmlFor={capaianId}>
                            <Textarea
                              id={capaianId}
                              placeholder="Bagaimana pemahaman siswa selama pertemuan?"
                              disabled={readOnly}
                              value={value?.capaianSiswa ?? ''}
                              onChange={(e) => updateKomponen(item.id, { capaianSiswa: e.target.value })}
                            />
                          </FormField>
                        </div>
                        <div className={styles.cell}>
                          <FormField label="Nilai" htmlFor={nilaiId} error={error}>
                            <Input
                              id={nilaiId}
                              inputMode="numeric"
                              placeholder="0-100"
                              disabled={readOnly}
                              autoComplete="off"
                              value={value?.nilai ?? ''}
                              onChange={(e) => {
                                updateKomponen(item.id, { nilai: parseDigits(e.target.value, 3) })
                                clearFieldError(item.id)
                              }}
                              aria-invalid={error ? true : undefined}
                              aria-describedby={error ? fieldErrorId(nilaiId) : undefined}
                            />
                          </FormField>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </div>
            )}

            {penilaian && (
              <FormField label="Catatan Tutor (opsional)" htmlFor={catatanId}>
                <Textarea
                  id={catatanId}
                  value={catatan}
                  disabled={readOnly}
                  onChange={(e) => setCatatan(e.target.value)}
                />
              </FormField>
            )}

            {!readOnly && penilaian && (
              <div className={styles.footer}>
                <Button type="submit" className={styles.submit} loading={isPending}>
                  Simpan Penilaian
                </Button>
              </div>
            )}
          </form>
        )}
      </div>
    </article>
  )
}
