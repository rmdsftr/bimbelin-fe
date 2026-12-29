import { Link } from 'react-router'
import ilustrasiJadwal from '@/assets/empty3.png'
import { formatTanggal } from '@/modules/pertemuan'
import { EmptyState, NameSummary, SectionCard } from '@/shared/components'
import { Skeleton } from '@/shared/ui'
import type { JadwalItem } from '../types'
import styles from './JadwalMendatang.module.css'

function DaftarJadwal({ items, detailPath }: { items: JadwalItem[]; detailPath: string }) {
  const tanggalList = [...new Set(items.map((item) => item.tanggal))]

  return (
    <div className={styles.body}>
      {tanggalList.map((tanggal) => (
        <section key={tanggal} className={styles.group}>
          <h3 className={styles.tanggal}>{formatTanggal(tanggal)}</h3>
          <ul className={styles.list}>
            {items
              .filter((item) => item.tanggal === tanggal)
              .map((item) => (
                <li key={item.pertemuanId}>
                  <Link to={`${detailPath}/${item.pertemuanId}`} className={styles.item}>
                    <span className={styles.jam}>
                      {item.jamMulai} – {item.jamSelesai}
                    </span>
                    <span className={styles.info}>
                      <span className={styles.siswa}>
                        <NameSummary names={item.siswa} />
                      </span>
                      {item.lokasi && <span className={styles.lokasi}>{item.lokasi}</span>}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

type JadwalMendatangProps = {
  items?: JadwalItem[]
  total?: number
  detailPath: string
}

export function JadwalMendatang({ items, total, detailPath }: JadwalMendatangProps) {
  return (
    <SectionCard title="Jadwal mendatang" description={total === undefined ? undefined : `${total} pertemuan`}>
      {!items ? (
        <div className={styles.body} aria-busy="true">
          <Skeleton width={120} />
          <Skeleton height={36} />
        </div>
      ) : items.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState image={ilustrasiJadwal} description="Tidak ada jadwal pertemuan mendatang" />
        </div>
      ) : (
        <DaftarJadwal items={items} detailPath={detailPath} />
      )}
    </SectionCard>
  )
}
