import { GraduationCap, UserCheck, Users } from 'lucide-react'
import { StatCard } from '@/shared/components'
import type { UserSummary } from '../types'
import styles from './AkunSummary.module.css'

type AkunSummaryProps = {
  summary?: UserSummary
  isPending: boolean
}

export function AkunSummary({ summary, isPending }: AkunSummaryProps) {
  const show = (value?: number) => value ?? '–'

  return (
    <div className={styles.summary}>
      <StatCard label="Total akun" value={show(summary?.total)} icon={Users} loading={isPending} />
      <StatCard
        label="Total tutor"
        value={show(summary?.totalTutor)}
        icon={GraduationCap}
        tone="info"
        loading={isPending}
      />
      <StatCard
        label="Total akun aktif"
        value={show(summary?.totalAktif)}
        icon={UserCheck}
        tone="success"
        loading={isPending}
      />
    </div>
  )
}
