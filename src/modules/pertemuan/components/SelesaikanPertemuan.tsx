import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { toast } from '@/shared/lib/toast'
import { Steps } from '@/shared/components'
import { Alert, Button, Skeleton } from '@/shared/ui'
import { usePenilaianPertemuan, useSimpanDokumentasi, useSimpanKehadiran } from '../hooks'
import type { Dokumentasi, FotoDokumentasi, PenilaianSiswa, PenilaianTutor, PertemuanProgres } from '../types'
import { AbsensiPertemuan } from './AbsensiPertemuan'
import { DokumentasiPertemuan } from './DokumentasiPertemuan'
import { IsiPenilaianSiswaCard } from './IsiPenilaianSiswaCard'
import penilaianStyles from './PertemuanPenilaian.module.css'
import styles from './SelesaikanPertemuan.module.css'

const STEPS = ['Absensi', 'Penilaian Siswa', 'Dokumentasi Pertemuan']

type SelesaikanPertemuanProps = {
  pertemuanId: string
  tutorId: string | null
  progres: PertemuanProgres
  dokumentasi: Dokumentasi[]
  onDokumentasiSaved: () => void
  editable: boolean
}

let nextFotoId = 0

const isFilled = (penilaian: PenilaianTutor | null) =>
  !!penilaian &&
  (penilaian.catatanTutor.trim() !== '' ||
    penilaian.komponen.some((item) => (item.capaianSiswa ?? '').trim() !== '' || (item.nilai ?? '').trim() !== ''))

const firstUnfinishedStep = ({ absensi, penilaianSiswa }: PertemuanProgres) => {
  if (!absensi) return 0
  if (penilaianSiswa.sudah < penilaianSiswa.total) return 1
  return 2
}

export function SelesaikanPertemuan({
  pertemuanId,
  tutorId,
  progres,
  dokumentasi,
  onDokumentasiSaved,
  editable,
}: SelesaikanPertemuanProps) {
  const { siswa, isPending, errorMessage } = usePenilaianPertemuan(pertemuanId)
  const [step, setStep] = useState(() => firstUnfinishedStep(progres))
  const [absensi, setAbsensi] = useState<Record<string, boolean>>({})
  const [absensiSaved, setAbsensiSaved] = useState(progres.absensi)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [foto, setFoto] = useState<FotoDokumentasi[]>([])
  const { submit: simpanAbsen, isPending: savingAbsen } = useSimpanKehadiran(pertemuanId, {
    onSuccess: (message) => {
      setAbsensi({})
      setAbsensiSaved(true)
      toast.success(message)
    },
    onError: toast.error,
  })
  const { submit: simpanDokumentasi, isPending: savingDokumentasi } = useSimpanDokumentasi(pertemuanId, {
    onSuccess: (message, uploaded) => {
      const ids = new Set(uploaded.map((item) => item.id))
      setFoto((prev) => prev.filter((item) => !ids.has(item.id)))
      onDokumentasiSaved()
      toast.success(message)
    },
    onError: toast.error,
  })

  const isHadir = (item: PenilaianSiswa) => absensi[item.pertemuanSiswaId] ?? item.hadir
  const siswaHadir = siswa.filter(isHadir)

  const renderStep = () => {
    if (step === 0)
      return (
        <AbsensiPertemuan
          siswa={siswa}
          isHadir={isHadir}
          disabled={!editable}
          onChange={(id, hadir) => {
            setAbsensi((prev) => ({ ...prev, [id]: hadir }))
            setAbsensiSaved(false)
          }}
        />
      )
    if (step === 1)
      return siswaHadir.length === 0 ? (
        <p className={penilaianStyles.empty}>Tidak ada siswa yang hadir di pertemuan ini.</p>
      ) : (
        <ul className={penilaianStyles.list}>
          {siswaHadir.map((item) => {
            const id = item.pertemuanSiswaId
            const penilaian = item.penilaian.find((penilaian) => penilaian.tutorId === tutorId) ?? null
            const filled = isFilled(penilaian)
            const open = expanded[id] ?? !filled
            return (
              <li key={id}>
                <IsiPenilaianSiswaCard
                  pertemuanId={pertemuanId}
                  siswa={item}
                  penilaian={penilaian}
                  editable={tutorId !== null}
                  readOnly={!editable}
                  open={open}
                  onToggle={() => setExpanded((prev) => ({ ...prev, [id]: !open }))}
                  filled={filled}
                  onSaved={() =>
                    setExpanded((prev) => {
                      const next = { ...prev }
                      delete next[id]
                      return next
                    })
                  }
                />
              </li>
            )
          })}
        </ul>
      )
    return (
      <DokumentasiPertemuan
        pertemuanId={pertemuanId}
        dokumentasi={dokumentasi}
        foto={foto}
        onAdd={(files) => {
          const items = files.map((file) => ({ id: nextFotoId++, file, keterangan: '' }))
          setFoto((prev) => [...prev, ...items])
        }}
        onRemove={(id) => setFoto((prev) => prev.filter((item) => item.id !== id))}
        editable={editable}
        onKeteranganChange={(id, keterangan) =>
          setFoto((prev) => prev.map((item) => (item.id === id ? { ...item, keterangan } : item)))
        }
      />
    )
  }

  return (
    <section className={penilaianStyles.section}>
      <div className={styles.header}>
        <Steps steps={STEPS} current={step} />
      </div>

      {errorMessage ? (
        <Alert tone="danger">{errorMessage}</Alert>
      ) : isPending ? (
        <div className={penilaianStyles.list} aria-busy="true">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} height={66} className={penilaianStyles.skeleton} />
          ))}
        </div>
      ) : siswa.length === 0 ? (
        <p className={penilaianStyles.empty}>Belum ada siswa di pertemuan ini.</p>
      ) : (
        renderStep()
      )}

      {!errorMessage && !isPending && (
        <div className={styles.footer}>
          {step > 0 && (
            <Button variant="outline-primary" className={styles.prev} onClick={() => setStep((prev) => prev - 1)}>
              <ArrowLeft />
              Sebelumnya
            </Button>
          )}
          {editable && step === 0 && !absensiSaved ? (
            <Button
              className={styles.next}
              loading={savingAbsen}
              onClick={() => simpanAbsen(siswa.map((item) => ({ siswaId: item.siswaId, hadir: isHadir(item) })))}
            >
              Simpan Absen
            </Button>
          ) : step < STEPS.length - 1 ? (
            <Button variant="outline-primary" className={styles.next} onClick={() => setStep((prev) => prev + 1)}>
              Selanjutnya
              <ArrowRight />
            </Button>
          ) : (
            editable && (
              <Button className={styles.finish} loading={savingDokumentasi} onClick={() => simpanDokumentasi(foto)}>
                Simpan Dokumentasi
              </Button>
            )
          )}
        </div>
      )}
    </section>
  )
}
