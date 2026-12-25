import { HandCoins, Landmark, Wallet } from 'lucide-react'
import { StatCard } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import type { PertemuanDetail } from '../types'
import styles from './PertemuanRingkasan.module.css'

type PertemuanRingkasanProps = {
  pertemuan?: PertemuanDetail
  isPending: boolean
}

export function PertemuanRingkasan({ pertemuan, isPending }: PertemuanRingkasanProps) {
  const show = (value?: number) => (value === undefined ? '–' : formatRupiah(value))

  return (
    <div className={styles.ringkasan}>
      <StatCard label="Total Pertemuan" value={show(pertemuan?.totalPertemuan)} icon={Wallet} loading={isPending} />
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
    </div>
  )
}
