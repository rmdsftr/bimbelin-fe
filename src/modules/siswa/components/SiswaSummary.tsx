import { School, UserCheck, Users } from 'lucide-react'
import { StatCard } from '@/shared/components'
import type { SiswaSummary as SiswaSummaryData } from '../types'
import styles from './SiswaSummary.module.css'

type SiswaSummaryProps = {
  summary?: SiswaSummaryData
  isPending: boolean
}

export function SiswaSummary({ summary, isPending }: SiswaSummaryProps) {
  const show = (value?: number) => value ?? '–'

  return (
    <div className={styles.summary}>
      <StatCard label="Total siswa" value={show(summary?.total)} icon={Users} loading={isPending} />
      <StatCard
        label="Total siswa aktif"
        value={show(summary?.totalAktif)}
        icon={UserCheck}
        tone="success"
        loading={isPending}
      />
      <StatCard
        label="Jumlah sekolah"
        value={show(summary?.totalSekolah)}
        icon={School}
        tone="info"
        loading={isPending}
      />
    </div>
  )
}
