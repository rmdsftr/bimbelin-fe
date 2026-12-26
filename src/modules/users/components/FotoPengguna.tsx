import { useState } from 'react'
import { Avatar, Modal } from '@/shared/ui'
import type { User } from '../types'
import styles from './FotoPengguna.module.css'

type FotoPenggunaProps = {
  user: Pick<User, 'nama' | 'foto'>
  className?: string
}

export function FotoPengguna({ user, className }: FotoPenggunaProps) {
  const [open, setOpen] = useState(false)
  const avatar = <Avatar nama={user.nama} foto={user.foto} size="lg" className={className} />

  if (!user.foto) return avatar

  return (
    <>
      <button type="button" aria-label="Lihat Foto" className={styles.lihat} onClick={() => setOpen(true)}>
        {avatar}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={user.nama} size="lg">
        <img src={user.foto} alt={user.nama} className={styles.penuh} />
      </Modal>
    </>
  )
}
