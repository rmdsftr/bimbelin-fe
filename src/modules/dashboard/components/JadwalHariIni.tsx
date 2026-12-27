import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import ilustrasiJadwal from '@/assets/empty3.png'
import { EmptyState, SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Skeleton } from '@/shared/ui'
import type { JadwalItem } from '../types'
import { Legend } from './Legend'
import styles from './JadwalHariIni.module.css'

const TICK_STEP = 2
const JARAK_LABEL = 0.13

const pad = (value: number) => String(value).padStart(2, '0')

const toJam = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`

const toHour = (jam: string) => {
  const [hour, minute] = jam.split(':').map(Number)
  return hour + minute / 60
}

function useJamSekarang() {
  const [jam, setJam] = useState(() => toJam(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => setJam(toJam(new Date())), 10_000)
    return () => window.clearInterval(timer)
  }, [])

  return jam
}

function Timeline({ items, detailPath }: { items: JadwalItem[]; detailPath: string }) {
  const jamSekarang = useJamSekarang()
  const start = Math.floor(Math.min(...items.map((item) => toHour(item.jamMulai))))
  const lastHour = Math.max(...items.map((item) => toHour(item.jamSelesai)))
  const end = start + Math.max(1, Math.ceil((lastHour - start) / TICK_STEP)) * TICK_STEP
  const ticks = Array.from({ length: (end - start) / TICK_STEP + 1 }, (_, i) => start + i * TICK_STEP)
  const toPercent = (hour: number) => `${((hour - start) / (end - start)) * 100}%`
  const now = toHour(jamSekarang)
  const showNow = now >= start && now <= end
  const toPosisi = (hour: number) => ({ '--posisi': toPercent(hour) }) as CSSProperties
  const dekatSekarang = (hour: number) => showNow && Math.abs(hour - now) / (end - start) < JARAK_LABEL

  return (
    <div className={styles.timeline}>
      <div className={styles.row} aria-hidden="true">
        <div className={styles.axis}>
          {ticks.map((hour) => (
            <span key={hour} className={cx(dekatSekarang(hour) && styles.tertutup)} style={toPosisi(hour)}>
              {pad(hour)}:00
            </span>
          ))}
        </div>
      </div>

      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.pertemuanId}>
            <Link to={`${detailPath}/${item.pertemuanId}`} className={cx(styles.row, styles.link)}>
              <span className={styles.jam}>
                {item.jamMulai} – {item.jamSelesai}
              </span>
              <span className={styles.info}>
                <span className={styles.siswa}>{item.siswa.join(', ')}</span>
                {item.lokasi && <span className={styles.lokasi}>{item.lokasi}</span>}
              </span>
              <span className={styles.track} aria-hidden="true">
                {ticks.map((hour) => (
                  <span key={hour} className={styles.tick} style={{ left: toPercent(hour) }} />
                ))}
                <span
                  className={cx(styles.bar, item.status === 'selesai' && styles.selesai)}
                  style={{
                    left: toPercent(toHour(item.jamMulai)),
                    right: `calc(100% - ${toPercent(toHour(item.jamSelesai))})`,
                  }}
                />
                {showNow && <span className={styles.now} style={{ left: toPercent(now) }} />}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {showNow && (
        <div className={cx(styles.row, styles.nowRow)}>
          <div className={cx(styles.axis, styles.nowAxis)}>
            <time style={toPosisi(now)}>{jamSekarang}</time>
          </div>
        </div>
      )}
    </div>
  )
}

type JadwalHariIniProps = {
  items?: JadwalItem[]
  detailPath: string
}

export function JadwalHariIni({ items, detailPath }: JadwalHariIniProps) {
  return (
    <SectionCard
      title="Jadwal hari ini"
      description={items && `${items.length} pertemuan`}
      action={
        items &&
        items.length > 0 && (
          <Legend
            items={[
              { label: 'Selesai', tone: 'secondary' },
              { label: 'Terjadwal', tone: 'primary' },
            ]}
          />
        )
      }
    >
      {!items ? (
        <div className={styles.loading} aria-busy="true">
          <Skeleton height={36} />
          <Skeleton height={36} />
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState image={ilustrasiJadwal} description="Tidak ada jadwal pertemuan hari ini" />
        </div>
      ) : (
        <Timeline items={items} detailPath={detailPath} />
      )}
    </SectionCard>
  )
}
