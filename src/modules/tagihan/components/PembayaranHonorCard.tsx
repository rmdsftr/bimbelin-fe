import { useState } from 'react'
import { Image, Plus } from 'lucide-react'
import { formatTanggal } from '@/modules/pertemuan'
import { FotoServer, SectionCard } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { toast } from '@/shared/lib/toast'
import { Button, Modal, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { useMuatUlangHonor } from '../hooks'
import type { HonorDetail } from '../types'
import { CatatPembayaranHonorForm } from './CatatPembayaranHonorForm'
import styles from './PembayaranTagihanCard.module.css'

type PembayaranHonorCardProps = {
  honor: HonorDetail
  readOnly?: boolean
}

export function PembayaranHonorCard({ honor, readOnly = false }: PembayaranHonorCardProps) {
  const [formOpen, setFormOpen] = useState(false)
  const closeForm = () => setFormOpen(false)
  const [viewing, setViewing] = useState<string | null>(null)
  const dilihat = honor.pembayaran.find((item) => item.id === viewing)
  const muatUlang = useMuatUlangHonor(honor.id)
  const bisaCatat = !readOnly && honor.status === 'final' && honor.sisa > 0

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
      {honor.pembayaran.length === 0 ? (
        <p className={styles.empty}>Belum ada pembayaran.</p>
      ) : (
        <Table>
          <THead>
            <Tr>
              <Th>Tanggal Bayar</Th>
              <Th className={styles.num}>Jumlah</Th>
              <Th>Catatan</Th>
              <Th>Bukti</Th>
              <Th>Dicatat oleh</Th>
            </Tr>
          </THead>
          <TBody>
            {honor.pembayaran.map((item) => (
              <Tr key={item.id}>
                <Td>{formatTanggal(item.tanggalBayar)}</Td>
                <Td className={styles.num}>{formatRupiah(item.jumlah)}</Td>
                <Td className={styles.catatan}>{item.catatan || '-'}</Td>
                <Td>
                  {item.buktiUrl ? (
                    <Button
                      variant="ghost"
                      className={styles.lihat}
                      aria-label={`Lihat bukti pembayaran ${formatTanggal(item.tanggalBayar)}`}
                      onClick={() => setViewing(item.id)}
                    >
                      <Image />
                      Lihat
                    </Button>
                  ) : (
                    '-'
                  )}
                </Td>
                <Td>{item.dicatatOleh || '-'}</Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}

      <Modal open={formOpen} onClose={closeForm} title="Catat Pembayaran" description={honor.nomor}>
        <CatatPembayaranHonorForm
          honor={honor}
          onCancel={closeForm}
          onSuccess={(message) => {
            closeForm()
            toast.success(message)
          }}
          onError={toast.error}
        />
      </Modal>

      <Modal
        open={Boolean(dilihat?.buktiUrl)}
        onClose={() => setViewing(null)}
        title="Bukti Pembayaran"
        description={dilihat && `${formatTanggal(dilihat.tanggalBayar)} · ${formatRupiah(dilihat.jumlah)}`}
        size="lg"
      >
        {dilihat?.buktiUrl && (
          <FotoServer url={dilihat.buktiUrl} alt="Bukti pembayaran" className={styles.viewer} onExpired={muatUlang} />
        )}
      </Modal>
    </SectionCard>
  )
}
