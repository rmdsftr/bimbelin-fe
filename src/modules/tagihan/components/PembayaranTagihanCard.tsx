import { useState } from 'react'
import { Plus } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { SectionCard } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Button, Modal, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { TagihanDetail } from '../types'
import { CatatPembayaranForm } from './CatatPembayaranForm'
import styles from './PembayaranTagihanCard.module.css'

type PembayaranTagihanCardProps = {
  tagihan: TagihanDetail
}

export function PembayaranTagihanCard({ tagihan }: PembayaranTagihanCardProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const bisaCatat = tagihan.status === 'final' && tagihan.sisa > 0

  return (
    <SectionCard
      title="Pembayaran"
      action={
        bisaCatat && (
          <Button variant="outline-primary" className={styles.addButton} onClick={() => setFormOpen(true)}>
            <Plus />
            Catat Pembayaran
          </Button>
        )
      }
    >
      {tagihan.pembayaran.length === 0 ? (
        <p className={styles.empty}>Belum ada pembayaran.</p>
      ) : (
        <Table>
          <THead>
            <Tr>
              <Th>Tanggal Bayar</Th>
              <Th className={styles.num}>Jumlah</Th>
              <Th>Catatan</Th>
              <Th>Dicatat oleh</Th>
            </Tr>
          </THead>
          <TBody>
            {tagihan.pembayaran.map((item) => (
              <Tr key={item.id}>
                <Td>{formatTanggal(item.tanggalBayar)}</Td>
                <Td className={styles.num}>{formatRupiah(item.jumlah)}</Td>
                <Td className={styles.catatan}>{item.catatan || '-'}</Td>
                <Td>{item.dicatatOleh || '-'}</Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}

      <Modal open={formOpen} onClose={closeForm} title="Catat Pembayaran" description={tagihan.nomor}>
        <CatatPembayaranForm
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
