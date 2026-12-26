import { CalendarCheck, HandCoins, Wallet } from 'lucide-react'
import { StatCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { formatRupiah } from '@/shared/lib/format'
import { Alert } from '@/shared/ui'
import { JadwalHariIni } from '../components/JadwalHariIni'
import { JadwalMendatang } from '../components/JadwalMendatang'
import { TindakLanjutList } from '../components/TindakLanjutList'
import { useHonorTutor, useJadwalTutor, useRingkasanTutor, useTindakLanjutTutor } from '../hooks'
import { tindakLanjutTutor } from '../tindak-lanjut'
import styles from './TutorDashboardPage.module.css'

export function TutorDashboardPage() {
  const { ringkasan, errorMessage: ringkasanError } = useRingkasanTutor()
  const { honor, errorMessage: honorError } = useHonorTutor()
  const { jadwal, errorMessage: jadwalError } = useJadwalTutor()
  const { tindakLanjut, errorMessage: tindakLanjutError } = useTindakLanjutTutor()

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>Ringkasan jadwal, pertemuan, dan honor kamu di Bimbel.in.</p>
      </header>

      <div className={styles.angka}>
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
        {honorError ? (
          <div className={styles.honorError}>
            <Alert tone="danger">{honorError}</Alert>
          </div>
        ) : (
          <>
            <StatCard
              label="Honor diterima bulan ini"
              value={honor && formatRupiah(honor.diterima)}
              icon={Wallet}
              loading={!honor}
            />
            <StatCard
              label="Honor belum dibayar"
              value={honor && formatRupiah(honor.belumDibayar)}
              icon={HandCoins}
              tone="warning"
              loading={!honor}
            />
          </>
        )}
      </div>

      <div className={styles.grid}>
        <div className={cx(styles.area, styles.hariIni)}>
          {jadwalError ? (
            <div>
              <Alert tone="danger">{jadwalError}</Alert>
            </div>
          ) : (
            <JadwalHariIni items={jadwal?.hariIni} detailPath="/tutor/pertemuan" />
          )}
        </div>

        <div className={cx(styles.area, styles.tindakLanjut)}>
          {tindakLanjutError ? (
            <div>
              <Alert tone="danger">{tindakLanjutError}</Alert>
            </div>
          ) : (
            <TindakLanjutList items={tindakLanjutTutor} tindakLanjut={tindakLanjut} />
          )}
        </div>

        {!jadwalError && (
          <div className={cx(styles.area, styles.mendatang)}>
            <JadwalMendatang
              items={jadwal?.mendatang}
              total={ringkasan?.jadwalMendatang}
              detailPath="/tutor/pertemuan"
            />
          </div>
        )}
      </div>
    </div>
  )
}
