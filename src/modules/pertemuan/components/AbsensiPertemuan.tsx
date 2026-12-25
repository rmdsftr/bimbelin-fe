import { Avatar, Switch, Table, TBody, Td, Th, THead, Tr } from '@/shared/ui'
import type { PenilaianSiswa } from '../types'
import penilaianStyles from './PertemuanPenilaian.module.css'
import tableStyles from './PertemuanTable.module.css'
import styles from './AbsensiPertemuan.module.css'

type AbsensiPertemuanProps = {
  siswa: PenilaianSiswa[]
  isHadir: (siswa: PenilaianSiswa) => boolean
  onChange: (pertemuanSiswaId: string, hadir: boolean) => void
  disabled: boolean
}

export function AbsensiPertemuan({ siswa, isHadir, onChange, disabled }: AbsensiPertemuanProps) {
  return (
    <div className={styles.wrap}>
      <Table>
        <THead>
          <Tr>
            <Th>Siswa</Th>
            <Th className={styles.kehadiran}>Kehadiran</Th>
          </Tr>
        </THead>
        <TBody>
          {siswa.map((item) => {
            const hadir = isHadir(item)
            return (
              <Tr key={item.pertemuanSiswaId}>
                <Td>
                  <span className={tableStyles.person}>
                    <Avatar nama={item.nama} size="sm" className={penilaianStyles.avatar} />
                    {item.nama}
                  </span>
                </Td>
                <Td className={styles.kehadiran}>
                  <Switch
                    aria-label={`Kehadiran ${item.nama}`}
                    checked={hadir}
                    disabled={disabled}
                    onChange={(checked) => onChange(item.pertemuanSiswaId, checked)}
                  >
                    {hadir ? 'Hadir' : 'Tidak hadir'}
                  </Switch>
                </Td>
              </Tr>
            )
          })}
        </TBody>
      </Table>
    </div>
  )
}
