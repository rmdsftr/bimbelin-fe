import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { SectionCard } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Badge, Button, Modal } from '@/shared/ui'
import { statusPembayaranLabel, statusPembayaranTone } from '../labels'
import type { HonorDetail } from '../types'
import { EditHonorForm } from './EditHonorForm'
import styles from './RingkasanTagihan.module.css'

type RingkasanHonorProps = {
  honor: HonorDetail
  readOnly?: boolean
}

export function RingkasanHonor({ honor, readOnly = false }: RingkasanHonorProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)

  return (
    <SectionCard
      title="Ringkasan"
      action={
        !readOnly && (
          <Button variant="outline" className={styles.editButton} onClick={() => setFormOpen(true)}>
            <Pencil />
            Edit
          </Button>
        )
      }
    >
      <dl className={styles.ringkasan}>
        <div className={styles.row}>
          <dt>Total</dt>
          <dd className={styles.total}>{formatRupiah(honor.total)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Terbayar</dt>
          <dd>{formatRupiah(honor.terbayar)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Sisa</dt>
          <dd>{formatRupiah(honor.sisa)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Status Pembayaran</dt>
          <dd>
            <Badge tone={statusPembayaranTone[honor.statusPembayaran]}>
              {statusPembayaranLabel[honor.statusPembayaran]}
            </Badge>
          </dd>
        </div>
        <div className={styles.catatan}>
          <dt>Catatan penyesuaian</dt>
          <dd>{honor.catatan || '-'}</dd>
        </div>
      </dl>

      <Modal open={formOpen} onClose={closeForm} title="Edit Honor" description={honor.nomor}>
        <EditHonorForm
          honor={honor}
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
