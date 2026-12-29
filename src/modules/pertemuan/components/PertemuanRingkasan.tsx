import { ArrowDown, HandCoins, Landmark, Wallet } from 'lucide-react'
import { StatCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Alert } from '@/shared/ui'
import { formatHonor } from '../labels'
import type { PertemuanDetail } from '../types'
import styles from './PertemuanRingkasan.module.css'

type PertemuanRingkasanProps = {
  pertemuan?: PertemuanDetail
  isPending: boolean
  onIsiHonor: () => void
}

export function PertemuanRingkasan({ pertemuan, isPending, onIsiHonor }: PertemuanRingkasanProps) {
  const show = (value?: number | null) => formatHonor(value ?? null)
  const totalHonor = pertemuan?.tutor.reduce((sum, item) => sum + (item.totalHonor ?? 0), 0) ?? 0
  const honorMelebihi = pertemuan && pertemuan.status !== 'batal' && totalHonor > pertemuan.totalPertemuan

  return (
    <>
      {honorMelebihi && <Alert tone="warning">Total honor tutor melebihi total pertemuan.</Alert>}
      <div className={styles.ringkasan}>
        <StatCard label="Total Pertemuan" value={show(pertemuan?.totalPertemuan)} icon={Wallet} loading={isPending} />
        {pertemuan?.bagiHasilTutor === null ? (
          <BagiHasilKosong onIsiHonor={pertemuan.status === 'batal' ? undefined : onIsiHonor} />
        ) : (
          <>
            <StatCard
              label="Bagi Hasil Tutor"
              value={show(pertemuan?.bagiHasilTutor)}
              icon={HandCoins}
              tone="info"
              loading={isPending}
            />
            <StatCard
              label="Bagi Hasil Owner"
              value={show(pertemuan?.bagiHasilOwner)}
              icon={Landmark}
              tone="success"
              loading={isPending}
            />
          </>
        )}
      </div>
    </>
  )
}

function BagiHasilKosong({ onIsiHonor }: { onIsiHonor?: () => void }) {
  const isi = (
    <>
      <span className={styles.icon} aria-hidden="true">
        <HandCoins />
      </span>
      <span className={styles.body}>
        <span className={styles.title}>Bagi hasil belum bisa dihitung</span>
        <span className={styles.description}>Honor tutor belum diisi</span>
      </span>
    </>
  )

  if (!onIsiHonor) return <div className={styles.kosong}>{isi}</div>

  return (
    <button type="button" className={cx(styles.kosong, styles.link)} onClick={onIsiHonor}>
      {isi}
      <span className={styles.action}>
        Isi honor
        <ArrowDown />
      </span>
    </button>
  )
}
