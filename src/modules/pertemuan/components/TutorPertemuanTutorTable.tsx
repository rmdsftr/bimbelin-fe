import { SectionCard } from '@/shared/components'
import { formatRupiah } from '@/shared/lib/format'
import { Avatar, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { TutorPertemuanTutor } from '../types'
import styles from './PertemuanTable.module.css'

type TutorPertemuanTutorTableProps = {
  tutor: TutorPertemuanTutor[]
}

const toRupiah = (value: number | null) => (value === null ? '-' : formatRupiah(value))

export function TutorPertemuanTutorTable({ tutor }: TutorPertemuanTutorTableProps) {
  return (
    <SectionCard title="Tutor" description="Honor tutor di pertemuan ini.">
      <Table>
        <THead>
          <Tr>
            <Th>Tutor</Th>
            <Th className={styles.num}>Honor</Th>
            <Th className={styles.num}>Honor Tambahan</Th>
            <Th className={styles.num}>Total Honor</Th>
          </Tr>
        </THead>
        <TBody>
          {tutor.map((item) => (
            <Tr key={item.id}>
              <Td>
                <span className={styles.person}>
                  <Avatar nama={item.nama} size="sm" />
                  {item.nama}
                </span>
              </Td>
              <Td className={styles.num}>{toRupiah(item.honor)}</Td>
              <Td className={styles.num}>{toRupiah(item.honorTambahan)}</Td>
              <Td className={styles.num}>{toRupiah(item.totalHonor)}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </SectionCard>
  )
}
