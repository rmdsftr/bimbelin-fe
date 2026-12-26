import { CalendarCheck } from 'lucide-react'
import { StatCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Alert } from '@/shared/ui'
import { ArusKasChart } from '../components/ArusKasChart'
import { JadwalHariIni } from '../components/JadwalHariIni'
import { JadwalMendatang } from '../components/JadwalMendatang'
import { RingkasanKeuangan } from '../components/RingkasanKeuangan'
import { TindakLanjutList } from '../components/TindakLanjutList'
import { useGrafik, useJadwal, useKeuangan, useRingkasan, useTindakLanjut } from '../hooks'
import { tindakLanjutOwner } from '../tindak-lanjut'
import styles from './OwnerDashboardPage.module.css'

export function OwnerDashboardPage() {
  const { ringkasan, errorMessage: ringkasanError } = useRingkasan()
  const { jadwal, errorMessage: jadwalError } = useJadwal()
  const { tindakLanjut, errorMessage: tindakLanjutError } = useTindakLanjut()
  const { grafik, errorMessage: grafikError } = useGrafik()
  const { keuangan, errorMessage: keuanganError } = useKeuangan()

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>Ringkasan jadwal, pertemuan, dan keuangan di Bimbel.in.</p>
      </header>

      <div className={styles.grid}>
        <div className={cx(styles.area, styles.hariIni)}>
          {jadwalError ? (
            <div>
              <Alert tone="danger">{jadwalError}</Alert>
            </div>
          ) : (
            <JadwalHariIni items={jadwal?.hariIni} detailPath="/owner/pertemuan" />
          )}
        </div>

        <div className={cx(styles.area, styles.selesai)}>
          {ringkasanError ? (
            <div>
              <Alert tone="danger">{ringkasanError}</Alert>
            </div>
          ) : (
            <StatCard
              label="Pertemuan selesai bulan ini"
              value={ringkasan?.pertemuanSelesaiBulanIni}
              icon={CalendarCheck}
              tone="success"
              loading={!ringkasan}
            />
          )}
        </div>

        {!jadwalError && (
          <div className={cx(styles.area, styles.mendatang)}>
            <JadwalMendatang
              items={jadwal?.mendatang}
              total={ringkasan?.jadwalMendatang}
              detailPath="/owner/pertemuan"
            />
          </div>
        )}

        <div className={cx(styles.area, styles.tindakLanjut)}>
          {tindakLanjutError ? (
            <div>
              <Alert tone="danger">{tindakLanjutError}</Alert>
            </div>
          ) : (
            <TindakLanjutList items={tindakLanjutOwner} tindakLanjut={tindakLanjut} />
          )}
        </div>

        <div className={cx(styles.area, styles.grafik)}>
          {grafikError ? (
            <div>
              <Alert tone="danger">{grafikError}</Alert>
            </div>
          ) : (
            <ArusKasChart data={grafik} />
          )}
        </div>
      </div>

      {keuanganError ? <Alert tone="danger">{keuanganError}</Alert> : <RingkasanKeuangan keuangan={keuangan} />}
    </div>
  )
}
