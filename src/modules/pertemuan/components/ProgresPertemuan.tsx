import { Check } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { formatTanggalWaktu } from '../labels'
import type { PertemuanProgres } from '../types'
import styles from './ProgresPertemuan.module.css'

type Tahap = {
  label: string
  done: boolean
  keterangan: string
  jumlah?: { sudah: number; total: number }
}

const persen = ({ sudah, total }: { sudah: number; total: number }) =>
  total > 0 ? Math.min(100, (sudah / total) * 100) : 100

export function ProgresPertemuan({ progres }: { progres: PertemuanProgres }) {
  const { materi, komponenPenilaian, absensi, absensiAt, penilaianSiswa, dokumentasi } = progres

  const tahap: Tahap[] = [
    { label: 'Materi Pertemuan', done: materi, keterangan: materi ? 'Sudah diisi' : 'Belum diisi' },
    {
      label: 'Komponen Penilaian',
      done: komponenPenilaian.sudah >= komponenPenilaian.total,
      keterangan: `${komponenPenilaian.sudah}/${komponenPenilaian.total} penilaian sudah punya komponen`,
      jumlah: komponenPenilaian,
    },
    {
      label: 'Absensi',
      done: absensi,
      keterangan: absensiAt ? `Diabsen ${formatTanggalWaktu(absensiAt)}` : 'Belum diabsen',
    },
    {
      label: 'Penilaian Siswa',
      done: penilaianSiswa.sudah >= penilaianSiswa.total,
      keterangan: `${penilaianSiswa.sudah}/${penilaianSiswa.total} penilaian sudah diisi`,
      jumlah: penilaianSiswa,
    },
    {
      label: 'Dokumentasi Pertemuan',
      done: dokumentasi > 0,
      keterangan: dokumentasi > 0 ? `${dokumentasi} foto` : 'Belum ada foto',
    },
  ]

  return (
    <ol className={styles.list}>
      {tahap.map((item) => (
        <li key={item.label} className={cx(styles.tahap, item.done && styles.done)}>
          <span className={styles.status} aria-hidden="true">
            {item.done && <Check />}
          </span>
          <div className={styles.info}>
            <p className={styles.label}>{item.label}</p>
            <p className={styles.keterangan}>{item.keterangan}</p>
            {item.jumlah && (
              <span className={styles.bar} aria-hidden="true">
                <span className={styles.fill} style={{ width: `${persen(item.jumlah)}%` }} />
              </span>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
