import { SectionCard } from '@/shared/components'
import { cx } from '@/shared/lib/cx'
import { Avatar, Badge, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import { formatHonor, HONOR_KOSONG } from '../labels'
import type { TutorPertemuanTutor } from '../types'
import styles from './PertemuanTable.module.css'

type TutorPertemuanTutorTableProps = {
  tutor: TutorPertemuanTutor[]
  tutorId?: string
}

export function TutorPertemuanTutorTable({ tutor, tutorId }: TutorPertemuanTutorTableProps) {
  const belumDiisi = (item: TutorPertemuanTutor) => item.tutorId === tutorId && item.honor === null
  const urut = tutor.toSorted((a, b) => Number(belumDiisi(b)) - Number(belumDiisi(a)))
  const numClass = (item: TutorPertemuanTutor) => cx(styles.num, item.honor === null && styles.kosong)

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
          {urut.map((item) => (
            <Tr key={item.id}>
              <Td>
                <span className={styles.person}>
                  <Avatar nama={item.nama} size="sm" />
                  {item.nama}
                </span>
              </Td>
              <Td className={numClass(item)}>
                {belumDiisi(item) ? <Badge>{HONOR_KOSONG}</Badge> : formatHonor(item.honor)}
              </Td>
              <Td className={numClass(item)}>{formatHonor(item.honor === null ? null : item.honorTambahan)}</Td>
              <Td className={numClass(item)}>{formatHonor(item.totalHonor)}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </SectionCard>
  )
}
