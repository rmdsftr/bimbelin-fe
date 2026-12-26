import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { SectionCard } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Badge, Button, Modal } from '@/shared/ui'
import { statusPembayaranLabel, statusPembayaranTone } from '../labels'
import type { TagihanDetail } from '../types'
import { EditTagihanForm } from './EditTagihanForm'
import styles from './RingkasanTagihan.module.css'

type RingkasanTagihanProps = {
  tagihan: TagihanDetail
}

export function RingkasanTagihan({ tagihan }: RingkasanTagihanProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)

  return (
    <SectionCard
      title="Ringkasan"
      action={
        <Button variant="outline" className={styles.editButton} onClick={() => setFormOpen(true)}>
          <Pencil />
          Edit
        </Button>
      }
    >
      <dl className={styles.ringkasan}>
        <div className={styles.row}>
          <dt>Total</dt>
          <dd className={styles.total}>{formatRupiah(tagihan.total)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Terbayar</dt>
          <dd>{formatRupiah(tagihan.terbayar)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Sisa</dt>
          <dd>{formatRupiah(tagihan.sisa)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Status Pembayaran</dt>
          <dd>
            <Badge tone={statusPembayaranTone[tagihan.statusPembayaran]}>
              {statusPembayaranLabel[tagihan.statusPembayaran]}
            </Badge>
          </dd>
        </div>
        <div className={styles.catatan}>
          <dt>Catatan diskon</dt>
          <dd>{tagihan.catatan || '-'}</dd>
        </div>
      </dl>

      <Modal open={formOpen} onClose={closeForm} title="Edit Tagihan" description={tagihan.nomor}>
        <EditTagihanForm
          tagihan={tagihan}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>
    </SectionCard>
  )
}
