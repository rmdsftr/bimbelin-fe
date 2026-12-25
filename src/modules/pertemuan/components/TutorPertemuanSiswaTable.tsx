import { SectionCard } from '@/shared/components'
import { Avatar, Badge, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { TutorPertemuanSiswa } from '../types'
import styles from './PertemuanTable.module.css'

type TutorPertemuanSiswaTableProps = {
  siswa: TutorPertemuanSiswa[]
}

export function TutorPertemuanSiswaTable({ siswa }: TutorPertemuanSiswaTableProps) {
  return (
    <SectionCard title="Siswa" description="Kehadiran siswa di pertemuan ini.">
      <Table>
        <THead>
          <Tr>
            <Th>Siswa</Th>
            <Th>Kehadiran</Th>
            <Th>Catatan</Th>
          </Tr>
        </THead>
        <TBody>
          {siswa.map((item) => (
            <Tr key={item.id}>
              <Td>
                <span className={styles.person}>
                  <Avatar nama={item.nama} size="sm" />
                  {item.nama}
                </span>
              </Td>
              <Td>
                <Badge tone={item.hadir ? 'success' : 'danger'} dot>
                  {item.hadir ? 'Hadir' : 'Tidak hadir'}
                </Badge>
              </Td>
              <Td className={styles.catatan}>{item.catatan || '-'}</Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </SectionCard>
  )
}
