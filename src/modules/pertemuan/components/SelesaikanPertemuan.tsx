import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { compressImage } from '@/shared/lib/compressImage'
import { toast } from '@/shared/lib/toast'
import { Steps } from '@/shared/components'
import { Alert, Button, Skeleton } from '@/shared/ui'
import { usePenilaianPertemuan, useSimpanDokumentasi, useSimpanKehadiran, useSudahMulai } from '../hooks'
import { formatMulai } from '../labels'
import { isSiapDiselesaikan } from '../progres'
import type {
  Dokumentasi,
  FotoDokumentasi,
  KehadiranInput,
  PenilaianSiswa,
  PenilaianTutor,
  PertemuanProgres,
} from '../types'
import { validateFotoDokumentasi } from '../validation'
import { AbsensiPertemuan } from './AbsensiPertemuan'
import { DokumentasiPertemuan } from './DokumentasiPertemuan'
import { IsiPenilaianSiswaCard } from './IsiPenilaianSiswaCard'
import penilaianStyles from './PertemuanPenilaian.module.css'
import styles from './SelesaikanPertemuan.module.css'

const STEPS = ['Dokumentasi', 'Absensi', 'Penilaian Siswa']

type SelesaikanPertemuanProps = {
  pertemuanId: string
  tutorId: string | null
  tanggal: string
  jamMulai: string
  progres: PertemuanProgres
  dokumentasi: Dokumentasi[]
  onLengkap: () => void
  editable: boolean
}

let nextFotoId = 0

const isFilled = (penilaian: PenilaianTutor | null) =>
  !!penilaian &&
  (penilaian.catatanTutor.trim() !== '' ||
    penilaian.komponen.some((item) => (item.capaianSiswa ?? '').trim() !== '' || (item.nilai ?? '').trim() !== ''))

const isDinilai = (penilaian: PenilaianTutor | null | undefined) =>
  !!penilaian && penilaian.komponen.length > 0 && penilaian.komponen.every((item) => (item.nilai ?? '').trim() !== '')

const toDone = ({ dokumentasi, absensi, penilaianSiswa }: PertemuanProgres) => [
  dokumentasi > 0,
  absensi,
  absensi && penilaianSiswa.sudah >= penilaianSiswa.total,
]

const firstUnfinishedStep = (progres: PertemuanProgres, bisaAmbilFoto: boolean) => {
  const done = toDone(progres)
  const step = done.findIndex((selesai, index) => !selesai && (index > 0 || bisaAmbilFoto))
  return Math.max(step, 0)
}

export function SelesaikanPertemuan({
  pertemuanId,
  tutorId,
  tanggal,
  jamMulai,
  progres,
  dokumentasi,
  onLengkap,
  editable,
}: SelesaikanPertemuanProps) {
  const { siswa, isPending, errorMessage } = usePenilaianPertemuan(pertemuanId)
  const bisaAmbilFoto = useMediaQuery('(pointer: coarse)')
  const sudahMulai = useSudahMulai(tanggal, jamMulai)
  const mulaiPada = sudahMulai ? null : formatMulai(tanggal, jamMulai)
  const [step, setStep] = useState(() => firstUnfinishedStep(progres, bisaAmbilFoto))
  const [absensi, setAbsensi] = useState<Record<string, KehadiranInput>>({})
  const [absensiSaved, setAbsensiSaved] = useState(progres.absensi)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [foto, setFoto] = useState<FotoDokumentasi[]>([])
  const [memprosesFoto, setMemprosesFoto] = useState(false)
  const {
    submit: simpanAbsen,
    fieldErrors: absenErrors,
    clearFieldError: clearAbsenError,
    isPending: savingAbsen,
  } = useSimpanKehadiran(pertemuanId, {
    onSuccess: (message) => {
      setAbsensi({})
      setAbsensiSaved(true)
      toast.success(message)
    },
    onError: toast.error,
  })
  const antrean = foto.filter((item) => !item.ditolak)
  const {
    submit: simpanDokumentasi,
    progres: progresUpload,
    isPending: savingDokumentasi,
    bisaCobaLagi,
  } = useSimpanDokumentasi(pertemuanId, tutorId, {
    onTersimpan: (id) => setFoto((prev) => prev.filter((item) => item.id !== id)),
    onDitolak: (id, message) => {
      setFoto((prev) => prev.map((item) => (item.id === id ? { ...item, ditolak: message } : item)))
      toast.error(message)
    },
    onSuccess: (message) => {
      if (isSiapDiselesaikan({ ...progres, dokumentasi: 1 })) onLengkap()
      if (message) toast.success(message)
    },
    onError: toast.error,
  })

  const getAbsen = (item: PenilaianSiswa): KehadiranInput =>
    absensi[item.pertemuanSiswaId] ?? {
      siswaId: item.siswaId,
      hadir: item.hadir,
      durasiTambahan: String(item.durasiTambahan),
    }
  const siswaHadir = siswa.filter((item) => getAbsen(item).hadir)
  const getPenilaian = (item: PenilaianSiswa) =>
    item.penilaian.find((penilaian) => penilaian.tutorId === tutorId) ?? null

  const handlePenilaianSaved = (pertemuanSiswaId: string, saved: PenilaianTutor | undefined) => {
    setExpanded((prev) => {
      const next = { ...prev }
      delete next[pertemuanSiswaId]
      return next
    })
    const sudahLengkap = siswaHadir.every((item) => isDinilai(getPenilaian(item)))
    const lengkap = siswaHadir.every((item) =>
      isDinilai(item.pertemuanSiswaId === pertemuanSiswaId ? saved : getPenilaian(item)),
    )
    if (lengkap && !sudahLengkap) onLengkap()
  }

  const tambahFoto = async (files: File[]) => {
    setMemprosesFoto(true)
    const hasil = await Promise.all(files.map(compressImage))
    const { valid, errors } = validateFotoDokumentasi(hasil, dokumentasi.length + antrean.length)
    const items = valid.map((file) => ({ id: nextFotoId++, file, keterangan: '' }))
    setFoto((prev) => [...prev, ...items])
    setMemprosesFoto(false)
    errors.forEach(toast.error)
  }

  const selanjutnya = (
    <Button variant="outline-primary" className={styles.next} onClick={() => setStep((prev) => prev + 1)}>
      Selanjutnya
      <ArrowRight />
    </Button>
  )

  const renderStep = () => {
    if (step === 0)
      return (
        <DokumentasiPertemuan
          pertemuanId={pertemuanId}
          dokumentasi={dokumentasi}
          foto={foto}
          onAdd={(files) => void tambahFoto(files)}
          onRemove={(id) => setFoto((prev) => prev.filter((item) => item.id !== id))}
          editable={editable}
          mulaiPada={mulaiPada}
          bisaAmbilFoto={bisaAmbilFoto}
          memprosesFoto={memprosesFoto}
          uploading={savingDokumentasi}
          onKeteranganChange={(id, keterangan) =>
            setFoto((prev) => prev.map((item) => (item.id === id ? { ...item, keterangan } : item)))
          }
        />
      )
    if (step === 1)
      return (
        <AbsensiPertemuan
          siswa={siswa}
          getAbsen={getAbsen}
          errors={absenErrors}
          editable={editable}
          mulaiPada={mulaiPada}
          onChange={(id, absen) => {
            setAbsensi((prev) => ({ ...prev, [id]: absen }))
            setAbsensiSaved(false)
            clearAbsenError(absen.siswaId)
          }}
        />
      )
    return siswaHadir.length === 0 ? (
      <p className={penilaianStyles.empty}>Tidak ada siswa yang hadir di pertemuan ini.</p>
    ) : (
      <ul className={penilaianStyles.list}>
        {siswaHadir.map((item) => {
          const id = item.pertemuanSiswaId
          const penilaian = getPenilaian(item)
          const filled = isFilled(penilaian)
          const open = expanded[id] ?? !filled
          return (
            <li key={id}>
              <IsiPenilaianSiswaCard
                key={penilaian?.id}
                pertemuanId={pertemuanId}
                siswa={item}
                penilaian={penilaian}
                editable={tutorId !== null}
                readOnly={!editable}
                open={open}
                onToggle={() => setExpanded((prev) => ({ ...prev, [id]: !open }))}
                filled={filled}
                onSaved={(saved) => handlePenilaianSaved(id, saved)}
              />
            </li>
          )
        })}
      </ul>
    )
  }

  const renderLanjut = () => {
    if (step === 0 && editable && antrean.length > 0)
      return (
        <>
          {bisaCobaLagi && !savingDokumentasi && selanjutnya}
          <Button
            className={styles.finish}
            loading={savingDokumentasi}
            disabled={memprosesFoto}
            onClick={() => simpanDokumentasi(foto)}
          >
            {savingDokumentasi
              ? `${progresUpload.ke} dari ${progresUpload.total}`
              : bisaCobaLagi
                ? 'Coba Lagi'
                : 'Simpan Dokumentasi'}
          </Button>
        </>
      )
    if (step === 1 && editable && !absensiSaved)
      return (
        sudahMulai && (
          <Button
            className={styles.next}
            loading={savingAbsen}
            disabled={siswaHadir.length === 0}
            onClick={() => simpanAbsen(siswa.map(getAbsen))}
          >
            Simpan Absen
          </Button>
        )
      )
    return step < STEPS.length - 1 && selanjutnya
  }

  return (
    <section className={penilaianStyles.section}>
      <div className={styles.header}>
        <Steps steps={STEPS} current={step} done={toDone(progres)} />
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
          {renderLanjut()}
        </div>
      )}
    </section>
  )
}
