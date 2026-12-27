import { useState, type FormEvent } from 'react'
import { CreditCard, Landmark, Phone, Tag, User } from 'lucide-react'
import { FormField } from '@/shared/components'
import { fieldErrorId, NICKNAME_MAX } from '@/shared/lib/form'
import { Button, Input, Select } from '@/shared/ui'
import { BANK_LAINNYA, bankOptions } from '../banks'
import { useUpdateUserData } from '../hooks'
import type { Me } from '../types'
import styles from './DaftarAkunForm.module.css'

type EditDataFormProps = {
  user: Me
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const toBankOption = (namaBank: string | null) => {
  if (!namaBank) return ''
  return bankOptions.some((option) => option.value === namaBank) ? namaBank : BANK_LAINNYA
}

export function EditDataForm({ user, onCancel, onSuccess, onError }: EditDataFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useUpdateUserData(user, {
    onSuccess,
    onError,
    onUnchanged: onCancel,
  })
  const [bank, setBank] = useState(toBankOption(user.namaBank))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    submit({
      nama: String(form.get('nama') ?? ''),
      nickname: String(form.get('nickname') ?? ''),
      noHp: String(form.get('no_hp') ?? ''),
      namaBank: String((bank === BANK_LAINNYA ? form.get('nama_bank_lainnya') : bank) ?? ''),
      noRekening: String(form.get('no_rekening') ?? ''),
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormField label="Nama" htmlFor="nama" error={fieldErrors.nama}>
          <Input
            id="nama"
            name="nama"
            prefix={<User />}
            placeholder="Nama lengkap"
            autoComplete="off"
            autoFocus
            defaultValue={user.nama}
            onChange={() => clearFieldError('nama')}
            aria-invalid={fieldErrors.nama ? true : undefined}
            aria-describedby={fieldErrors.nama ? fieldErrorId('nama') : undefined}
          />
        </FormField>

        <FormField label="Nama Panggilan" htmlFor="nickname" error={fieldErrors.nickname}>
          <Input
            id="nickname"
            name="nickname"
            prefix={<Tag />}
            placeholder="Nama panggilan"
            autoComplete="off"
            maxLength={NICKNAME_MAX}
            defaultValue={user.nickname}
            onChange={() => clearFieldError('nickname')}
            aria-invalid={fieldErrors.nickname ? true : undefined}
            aria-describedby={fieldErrors.nickname ? fieldErrorId('nickname') : undefined}
          />
        </FormField>

        <FormField label="No. HP" htmlFor="no_hp">
          <Input
            id="no_hp"
            name="no_hp"
            type="tel"
            prefix={<Phone />}
            placeholder="08xxxxxxxxxx"
            autoComplete="off"
            defaultValue={user.noHp ?? ''}
          />
        </FormField>

        <div className={styles.row}>
          <FormField label="Nama Bank" htmlFor="nama_bank">
            <Select
              id="nama_bank"
              prefix={<Landmark />}
              placeholder="Pilih bank"
              searchable
              searchPlaceholder="Cari bank…"
              emptyText="Bank tidak ditemukan"
              options={bankOptions}
              value={bank}
              onChange={setBank}
            />
          </FormField>

          <FormField label="No. Rekening" htmlFor="no_rekening">
            <Input
              id="no_rekening"
              name="no_rekening"
              inputMode="numeric"
              prefix={<CreditCard />}
              placeholder={bank ? 'Nomor rekening' : 'Pilih bank dulu'}
              autoComplete="off"
              disabled={!bank && !user.noRekening}
              defaultValue={user.noRekening ?? ''}
            />
          </FormField>
        </div>

        {bank === BANK_LAINNYA && (
          <FormField label="Nama Bank Lainnya" htmlFor="nama_bank_lainnya">
            <Input
              id="nama_bank_lainnya"
              name="nama_bank_lainnya"
              prefix={<Landmark />}
              placeholder="Tulis nama bank"
              autoComplete="off"
              defaultValue={toBankOption(user.namaBank) === BANK_LAINNYA ? (user.namaBank ?? '') : ''}
            />
          </FormField>
        )}
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending}>
          Simpan
        </Button>
      </footer>
    </form>
  )
}
