import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import ilustrasiJadwal from '@/assets/empty3.png'
import { EmptyState, NameSummary, SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Button, Skeleton } from '@/shared/ui'
import type { JadwalItem } from '../types'
import { Legend } from './Legend'
import styles from './JadwalHariIni.module.css'

const SEHARI = 24
const PILIHAN_JARAK_JAM = [1, 2, 3, 4, 6]
const MAKS_LABEL = 6
const JARAK_LABEL = 0.16
const TAMPIL_AWAL = 5

const pad = (value: number) => String(value).padStart(2, '0')

const toJam = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`

const toHour = (jam: string) => {
  const [hour, minute] = jam.split(':').map(Number)
  return hour + minute / 60
}

const toRentang = (items: JadwalItem[]) => {
  const jamPertama = Math.floor(Math.min(...items.map((item) => toHour(item.jamMulai))))
  const jamTerakhir = Math.max(...items.map((item) => toHour(item.jamSelesai)))
  const hitungRuas = (jarak: number) => Math.max(1, Math.ceil((jamTerakhir - jamPertama) / jarak))
  const jarak = PILIHAN_JARAK_JAM.find((pilihan) => hitungRuas(pilihan) < MAKS_LABEL) ?? SEHARI
  const ruas = hitungRuas(jarak)
  const start = Math.min(jamPertama, SEHARI - ruas * jarak)
  return {
    start,
    end: start + ruas * jarak,
    ticks: Array.from({ length: ruas + 1 }, (_, i) => start + i * jarak),
  }
}

const pilihTerdekat = (items: JadwalItem[], sekarang: number) => {
  const index = items.findIndex((item) => toHour(item.jamSelesai) > sekarang)
  const berikutnya = index === -1 ? items.length : index
  const awal = Math.max(0, Math.min(berikutnya, items.length - TAMPIL_AWAL))
  return items.slice(awal, awal + TAMPIL_AWAL)
}

const toDescription = (items: JadwalItem[]) => {
  const selesai = items.filter((item) => item.status === 'selesai').length
  return selesai > 0 ? `${items.length} pertemuan · ${selesai} selesai` : `${items.length} pertemuan`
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
  const [semua, setSemua] = useState(false)
  const { start, end, ticks } = toRentang(items)
  const toPercent = (hour: number) => `${((hour - start) / (end - start)) * 100}%`
  const now = toHour(jamSekarang)
  const showNow = now >= start && now <= end
  const tampil = semua ? items : pilihTerdekat(items, now)
  const toPosisi = (hour: number) => ({ '--posisi': toPercent(hour) }) as CSSProperties
  const dekatSekarang = (hour: number) => showNow && Math.abs(hour - now) / (end - start) < JARAK_LABEL

  return (
    <>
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
          {tampil.map((item) => (
            <li key={item.pertemuanId}>
              <Link to={`${detailPath}/${item.pertemuanId}`} className={cx(styles.row, styles.link)}>
                <span className={styles.jam}>
                  {item.jamMulai} – {item.jamSelesai}
                </span>
                <span className={styles.info}>
                  <span className={styles.siswa}>
                    <NameSummary names={item.siswa} />
                  </span>
                  {item.lokasi && <span className={styles.lokasi}>{item.lokasi}</span>}
                </span>
                <span className={styles.track} aria-hidden="true">
                  {ticks.map((hour) => (
                    <span key={hour} className={styles.tick} style={{ left: toPercent(hour) }} />
                  ))}
                  {showNow && <span className={styles.now} style={{ left: toPercent(now) }} />}
                  <span
                    className={cx(styles.bar, item.status === 'selesai' && styles.selesai)}
                    style={{
                      left: toPercent(toHour(item.jamMulai)),
                      right: `calc(100% - ${toPercent(toHour(item.jamSelesai))})`,
                    }}
                  />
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

      {items.length > TAMPIL_AWAL && (
        <div className={styles.footer}>
          <Button variant="ghost" aria-expanded={semua} onClick={() => setSemua((prev) => !prev)}>
            {semua ? 'Tampilkan lebih sedikit' : `Lihat semua (${items.length})`}
          </Button>
        </div>
      )}
    </>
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
      description={items && toDescription(items)}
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
