import { EmptyState } from '@/shared/components'
import { Avatar, Badge, Skeleton, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { jenjangTone } from '../labels'
import type { TutorSiswa } from '../types'
import styles from './TutorSiswaTable.module.css'

type TutorSiswaTableProps = {
  siswa: TutorSiswa[]
  isPending: boolean
  filtered: boolean
}

const COLUMN_COUNT = 5
const SKELETON_ROWS = 5

function SkeletonRow() {
  return (
    <Tr className={styles.row}>
      <Td className={styles.namaCell}>
        <span className={styles.siswa}>
          <Skeleton circle width={28} height={28} />
          <Skeleton width={140} />
        </span>
      </Td>
      <Td className={styles.jenjangCell}>
        <Skeleton width={44} height={22} />
      </Td>
      <Td className={styles.kelasCell}>
        <Skeleton width={24} />
      </Td>
      <Td className={styles.sekolahCell}>
        <Skeleton width={120} />
      </Td>
      <Td className={styles.mapelCell}>
        <Skeleton width={96} height={22} />
      </Td>
    </Tr>
  )
}

export function TutorSiswaTable({ siswa, isPending, filtered }: TutorSiswaTableProps) {
  return (
    <Table className={styles.table} aria-busy={isPending || undefined}>
      <THead className={styles.head}>
        <Tr>
          <Th className={styles.namaHead}>Nama Siswa</Th>
          <Th className={styles.jenjangHead}>Jenjang</Th>
          <Th className={styles.kelasHead}>Kelas</Th>
          <Th className={styles.sekolahHead}>Sekolah</Th>
          <Th>Mapel</Th>
        </Tr>
      </THead>
      <TBody className={styles.body}>
        {isPending ? (
          Array.from({ length: SKELETON_ROWS }, (_, i) => <SkeletonRow key={i} />)
        ) : siswa.length === 0 ? (
          <Tr className={styles.emptyRow}>
            <Td colSpan={COLUMN_COUNT} className={styles.empty}>
              {filtered ? (
                'Tidak ada siswa yang cocok'
              ) : (
                <EmptyState
                  title="Belum ada siswa"
                  description="Siswa akan muncul jika sudah hadir di pertemuan kamu yang selesai"
                />
              )}
            </Td>
          </Tr>
        ) : (
          siswa.map((item) => (
            <Tr key={item.id} className={styles.row}>
              <Td className={styles.namaCell}>
                <span className={styles.siswa}>
                  <Avatar nama={item.nama} foto={null} size="sm" />
                  <span className={styles.nama}>{item.nama}</span>
                </span>
              </Td>
              <Td className={styles.jenjangCell}>
                <Badge tone={jenjangTone(item.jenjang)}>{item.jenjang}</Badge>
              </Td>
              <Td className={styles.kelasCell}>
                <span className={styles.kelasLabel}>Kelas </span>
                {item.kelas}
              </Td>
              <Td className={styles.sekolahCell}>{item.sekolah}</Td>
              <Td className={styles.mapelCell}>
                <ul className={styles.mapel}>
                  {item.mapel.map(({ id, nama }) => (
                    <li key={id}>
                      <Badge>{nama}</Badge>
                    </li>
                  ))}
                </ul>
              </Td>
            </Tr>
          ))
        )}
      </TBody>
    </Table>
  )
}
