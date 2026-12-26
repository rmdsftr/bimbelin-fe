import { formatRupiah } from '@/shared/lib/format'
import { Skeleton } from '@/shared/ui'
import type { Keuangan } from '../types'
import styles from './RingkasanKeuangan.module.css'

export function RingkasanKeuangan({ keuangan }: { keuangan?: Keuangan }) {
  const show = (value?: number) => (value === undefined ? <Skeleton width={96} height={20} /> : formatRupiah(value))

  return (
    <dl className={styles.card} aria-busy={!keuangan}>
      <div className={styles.utama}>
        <dt>Pendapatan owner bulan ini</dt>
        <dd>{keuangan ? formatRupiah(keuangan.pendapatanOwner) : <Skeleton width={180} height={34} />}</dd>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <dt>Uang masuk bulan ini</dt>
          <dd>{show(keuangan?.uangMasuk)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Uang keluar bulan ini</dt>
          <dd>{show(keuangan?.uangKeluar)}</dd>
        </div>
      </div>

      <div className={styles.group}>
        <div className={styles.row}>
          <dt>Sisa tagihan</dt>
          <dd>{show(keuangan?.sisaTagihan)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Sisa honor</dt>
          <dd>{show(keuangan?.sisaHonor)}</dd>
        </div>
      </div>
    </dl>
  )
}
