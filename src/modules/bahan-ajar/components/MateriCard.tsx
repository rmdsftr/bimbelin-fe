import type { ReactNode } from 'react'
import { ChevronDown, ListChecks, Pencil, Trash2 } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import { Badge, IconButton } from '@/shared/ui'
import { jenjangTone } from '../labels'
import type { Materi, MateriTujuan } from '../types'
import { TujuanList } from './TujuanList'
import styles from './MateriCard.module.css'

type MateriCardProps = {
  materi: Materi
  expanded: boolean
  handle?: ReactNode
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
  onReorderTujuan: (tujuan: MateriTujuan[]) => void
}

export function MateriCard({
  materi,
  expanded,
  handle,
  onToggle,
  onEdit,
  onDelete,
  onReorderTujuan,
}: MateriCardProps) {
  const panelId = `materi-${materi.id}-tujuan`

  return (
    <article className={cx(styles.card, expanded && styles.expanded)}>
      <div className={styles.header}>
        {handle}
        <span className={styles.no} aria-label={`Urutan ${materi.urutan}`}>
          {materi.urutan}
        </span>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className={styles.main}>
            <span className={styles.topik}>{materi.topik}</span>
            {materi.deskripsi && <span className={styles.deskripsi}>{materi.deskripsi}</span>}
            <span className={styles.meta}>
              <Badge tone={jenjangTone(materi.jenjang)}>{materi.jenjang}</Badge>
              <Badge tone="neutral">{materi.mapelNama}</Badge>
              <span className={styles.count}>
                <ListChecks aria-hidden="true" />
                {materi.tujuan.length} tujuan
              </span>
            </span>
          </span>
          <ChevronDown className={styles.chevron} aria-hidden="true" />
        </button>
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

      {expanded && (
        <div id={panelId} className={styles.body}>
          <p className={styles.bodyTitle}>Tujuan Materi</p>
          {materi.tujuan.length === 0 ? (
            <p className={styles.tujuanEmpty}>Tujuan materi pembelajaran belum ditambahkan</p>
          ) : (
            <TujuanList items={materi.tujuan} onReorder={onReorderTujuan} />
          )}
        </div>
      )}
    </article>
  )
}
