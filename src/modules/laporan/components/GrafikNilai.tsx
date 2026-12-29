import type { CSSProperties } from 'react'
import { formatTanggal } from '@/modules/pertemuan'
import { cx } from '@/shared/lib/cx'
import { Skeleton } from '@/shared/ui'
import type { NilaiPertemuan } from '../types'
import styles from './GrafikNilai.module.css'

const MIN_TITIK = 2
const MAKS_ANGKA = 10
const MAKS_TANGGAL = 6
const BATAS_BAWAH_ANGKA = 15
const SELISIH_LEMBAH = 5
const TICKS = [0, 25, 50, 75, 100]

const tanggalPendek = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' })

const formatTanggalPendek = (tanggal: string) => {
  const [year, month, day] = tanggal.split('-').map(Number)
  return tanggalPendek.format(new Date(year, month - 1, day))
}

const toTitik = (data: NilaiPertemuan[]) =>
  data.flatMap(({ pertemuanSiswaId, tanggal, rataNilai }) =>
    typeof rataNilai === 'number' ? [{ id: pertemuanSiswaId, tanggal, nilai: rataNilai }] : [],
  )

const isAngkaDiAtas = (nilai: number, sebelum = nilai, sesudah = nilai) =>
  nilai < BATAS_BAWAH_ANGKA || (sebelum + sesudah) / 2 - nilai < SELISIH_LEMBAH

export function GrafikNilaiSkeleton() {
  return (
    <div className={styles.section} aria-busy="true">
      <p className={styles.title}>Perkembangan nilai</p>
      <div className={styles.loading}>
        <Skeleton height="100%" />
      </div>
    </div>
  )
}

export function GrafikNilai({ data }: { data: NilaiPertemuan[] }) {
  const titik = toTitik(data)
  if (titik.length < MIN_TITIK) return null

  const toCenter = (index: number) => ((index + 0.5) / titik.length) * 100
  const jarakTanggal = Math.ceil(titik.length / MAKS_TANGGAL)
  const isAngkaTampil = (index: number) =>
    titik.length <= MAKS_ANGKA || index === 0 || index === titik.length - 1

  return (
    <figure className={styles.section}>
      <figcaption className={styles.title}>Perkembangan nilai</figcaption>
      <div className={styles.chart}>
        <div className={styles.axis} aria-hidden="true">
          {TICKS.map((tick) => (
            <span key={tick} style={{ bottom: `${tick}%` }}>
              {tick}
            </span>
          ))}
        </div>

        <div className={styles.plot} style={{ '--awal': `${toCenter(0)}%` } as CSSProperties}>
          {TICKS.map((tick) => (
            <span key={tick} className={styles.grid} style={{ bottom: `${tick}%` }} aria-hidden="true" />
          ))}

          <svg className={styles.line} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={titik.map(({ nilai }, index) => `${toCenter(index)},${100 - nilai}`).join(' ')} />
          </svg>

          <ul className={styles.groups}>
            {titik.map(({ id, tanggal, nilai }, index) => (
              <li
                key={id}
                className={styles.group}
                tabIndex={0}
                style={
                  {
                    '--center': `${toCenter(index)}%`,
                    '--nilai': `${nilai}%`,
                    '--urutan': index / (titik.length - 1),
                  } as CSSProperties
                }
              >
                <span className={styles.dot} aria-hidden="true" />
                {isAngkaTampil(index) && (
                  <span
                    className={cx(
                      styles.angka,
                      isAngkaDiAtas(nilai, titik[index - 1]?.nilai, titik[index + 1]?.nilai)
                        ? styles.angkaAtas
                        : styles.angkaBawah,
                    )}
                    aria-hidden="true"
                  >
                    {nilai}
                  </span>
                )}
                {index % jarakTanggal === 0 && (
                  <span className={styles.tanggal} aria-hidden="true">
                    {formatTanggalPendek(tanggal)}
                  </span>
                )}
                <div className={cx(styles.tooltip, nilai > 50 ? styles.tooltipBawah : styles.tooltipAtas)}>
                  <p className={styles.tooltipTitle}>{formatTanggal(tanggal)}</p>
                  <p className={styles.tooltipRow}>
                    <span className={styles.key} aria-hidden="true" />
                    <span>Rata-rata nilai</span>
                    <strong>{nilai}</strong>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  )
}
