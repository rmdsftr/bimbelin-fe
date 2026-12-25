import type { ReactNode } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { Badge, IconButton } from '@/shared/ui'
import { jenjangTone } from '../labels'
import type { Materi } from '../types'
import styles from './MateriCard.module.css'

type MateriCardProps = {
  materi: Materi
  handle?: ReactNode
  onEdit: () => void
  onDelete: () => void
}

export function MateriCard({ materi, handle, onEdit, onDelete }: MateriCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        {handle}
        <span className={styles.no} aria-label={`Urutan ${materi.urutan}`}>
          {materi.urutan}
        </span>
        <div className={styles.main}>
          <span className={styles.topik}>{materi.topik}</span>
          {materi.deskripsi && <span className={styles.deskripsi}>{materi.deskripsi}</span>}
          <span className={styles.meta}>
            <Badge tone={jenjangTone(materi.jenjang)}>{materi.jenjang}</Badge>
            <Badge tone="neutral">{materi.mapelNama}</Badge>
          </span>
        </div>
        <span className={styles.actions}>
          <IconButton aria-label={`Edit ${materi.topik}`} className={styles.action} onClick={onEdit}>
            <Pencil />
          </IconButton>
          <IconButton
            aria-label={`Hapus ${materi.topik}`}
            className={cx(styles.action, styles.danger)}
            onClick={onDelete}
          >
            <Trash2 />
          </IconButton>
        </span>
      </div>
    </article>
  )
}
