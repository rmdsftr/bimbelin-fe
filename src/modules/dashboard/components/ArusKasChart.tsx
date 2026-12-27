import type { CSSProperties } from 'react'
import { SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { Skeleton } from '@/shared/ui'
import type { ArusKasBulanan } from '../types'
import { Legend } from './Legend'
import styles from './ArusKasChart.module.css'

const bulanPendek = new Intl.DateTimeFormat('id-ID', { month: 'short' })
const bulanPanjang = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const ringkas = new Intl.NumberFormat('id-ID', { notation: 'compact' })

const TINGGI_PLACEHOLDER = '70%'

const toDate = (bulan: string) => {
  const [year, month] = bulan.split('-').map(Number)
  return new Date(year, month - 1, 1)
}

const toStep = (max: number) => {
  if (max === 0) return 1
  const rough = max / 4
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  return [1, 2, 2.5, 5, 10].map((n) => n * magnitude).find((step) => step >= rough) ?? rough
}

function Grafik({ data }: { data: ArusKasBulanan[] }) {
  const max = Math.max(0, ...data.flatMap(({ masuk, keluar }) => [masuk, keluar]))
  const isEmpty = max === 0
  const step = toStep(max)
  const tickCount = Math.ceil(max / step)
  const top = tickCount * step || 1
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => i * step)
  const toPercent = (value: number) => `${(value / top) * 100}%`
  const toHeight = (value: number) => (isEmpty ? TINGGI_PLACEHOLDER : toPercent(value))

  return (
    <div className={styles.chart}>
      <div className={styles.axis} aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick} style={{ bottom: toPercent(tick) }}>
            {ringkas.format(tick)}
          </span>
        ))}
      </div>

      <div className={styles.plot}>
        {ticks.map((tick) => (
          <span key={tick} className={styles.grid} style={{ bottom: toPercent(tick) }} aria-hidden="true" />
        ))}

        <ul className={styles.groups}>
          {data.map(({ bulan, masuk, keluar }, index) => (
            <li
              key={bulan}
              className={styles.group}
              tabIndex={0}
              style={
                {
                  '--center': `${((index + 0.5) / data.length) * 100}%`,
                  '--peak': toHeight(Math.max(masuk, keluar)),
                } as CSSProperties
              }
            >
              <span
                className={cx(styles.bar, styles.masuk, isEmpty && styles.placeholder)}
                style={{ height: toHeight(masuk) }}
                aria-hidden="true"
              />
              <span
                className={cx(styles.bar, styles.keluar, isEmpty && styles.placeholder)}
                style={{ height: toHeight(keluar) }}
                aria-hidden="true"
              />
              <span className={styles.bulan} aria-hidden="true">
                {bulanPendek.format(toDate(bulan))}
              </span>
              <div className={styles.tooltip}>
                <p className={styles.tooltipTitle}>{bulanPanjang.format(toDate(bulan))}</p>
                <p className={styles.tooltipRow}>
                  <span className={cx(styles.key, styles.masuk)} aria-hidden="true" />
                  <span>Uang masuk</span>
                  <strong>{formatRupiah(masuk)}</strong>
                </p>
                <p className={styles.tooltipRow}>
                  <span className={cx(styles.key, styles.keluar)} aria-hidden="true" />
                  <span>Uang keluar</span>
                  <strong>{formatRupiah(keluar)}</strong>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function ArusKasChart({ data }: { data?: ArusKasBulanan[] }) {
  return (
    <SectionCard
      title="Uang masuk dan uang keluar per bulan"
      description="6 bulan terakhir"
      action={
        <Legend
          items={[
            { label: 'Uang masuk', tone: 'secondary' },
            { label: 'Uang keluar', tone: 'primary' },
          ]}
        />
      }
    >
      {data ? (
        <Grafik data={data} />
      ) : (
        <div className={styles.loading} aria-busy="true">
          <Skeleton height="100%" />
        </div>
      )}
    </SectionCard>
  )
}
