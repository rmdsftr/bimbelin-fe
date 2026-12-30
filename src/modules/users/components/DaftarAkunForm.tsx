import { useState, type FormEvent } from 'react'
import { CreditCard, Landmark, Mail, Phone, Tag, User } from 'lucide-react'
import { FormField, FormSection } from '@/shared/components'
import { fieldErrorId, fieldHintId, NICKNAME_MAX } from '@/shared/lib/form'
import { Button, Input, SegmentedControl, Select } from '@/shared/ui'
import { BANK_LAINNYA, bankOptions, noRekeningPlaceholder } from '../banks'
import { useCreateUser } from '../hooks'
import { roleLabel } from '../labels'
import type { Role } from '../types'
import styles from './DaftarAkunForm.module.css'

type DaftarAkunFormProps = {
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

const roleOptions: { value: Role; label: string }[] = [
  { value: 'owner', label: roleLabel.owner },
  { value: 'tutor', label: roleLabel.tutor },
]

const invalidProps = (id: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? fieldErrorId(id) : undefined,
})

export function DaftarAkunForm({ onCancel, onSuccess, onError }: DaftarAkunFormProps) {
  const { submit, fieldErrors, clearFieldError, isPending } = useCreateUser({ onSuccess, onError })
  const [role, setRole] = useState<Role | null>(null)
  const [bank, setBank] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    submit({
      nama: String(form.get('nama') ?? ''),
      nickname: String(form.get('nickname') ?? ''),
      email: String(form.get('email') ?? ''),
      role,
      noHp: String(form.get('no_hp') ?? ''),
      namaBank: String((bank === BANK_LAINNYA ? form.get('nama_bank_lainnya') : bank) ?? ''),
      noRekening: String(form.get('no_rekening') ?? ''),
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormSection title="Data Wajib">
          <FormField label="Nama" htmlFor="nama" error={fieldErrors.nama}>
            <Input
              id="nama"
              name="nama"
              prefix={<User />}
              placeholder="Nama lengkap"
              autoComplete="off"
              autoFocus
              onChange={() => clearFieldError('nama')}
              {...invalidProps('nama', fieldErrors.nama)}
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
              onChange={() => clearFieldError('nickname')}
              {...invalidProps('nickname', fieldErrors.nickname)}
            />
          </FormField>

          <FormField
            label="Email"
            htmlFor="email"
            error={fieldErrors.email}
            hint="Hanya Gmail (xxxxx@gmail.com) yang bisa didaftarkan."
          >
            <Input
              id="email"
              name="email"
              type="email"
              prefix={<Mail />}
              placeholder="nama@email.com"
              autoComplete="off"
              onChange={() => clearFieldError('email')}
              {...invalidProps('email', fieldErrors.email)}
              aria-describedby={fieldErrors.email ? fieldErrorId('email') : fieldHintId('email')}
            />
          </FormField>

          <FormField
            label="Role"
            htmlFor="role"
            error={fieldErrors.role}
            hint="Fitur owner sudah merangkap menjadi tutor sekaligus"
          >
            <SegmentedControl
              id="role"
              aria-label="Role"
              options={roleOptions}
              value={role}
              onChange={(value) => {
                setRole(value)
                clearFieldError('role')
              }}
              invalid={Boolean(fieldErrors.role)}
              aria-describedby={fieldErrors.role ? fieldErrorId('role') : fieldHintId('role')}
            />
          </FormField>
        </FormSection>

        <FormSection title="Data Tambahan">
          <FormField label="No. HP" htmlFor="no_hp">
            <Input
              id="no_hp"
              name="no_hp"
              type="tel"
              prefix={<Phone />}
              placeholder="08xxxxxxxxxx"
              autoComplete="off"
            />
          </FormField>

          <div className={styles.row}>
            <FormField label="Bank / E-Wallet" htmlFor="nama_bank">
              <Select
                id="nama_bank"
                prefix={<Landmark />}
                placeholder="Pilih bank atau e-wallet"
                searchable
                searchPlaceholder="Cari bank atau e-wallet…"
                emptyText="Bank atau e-wallet tidak ditemukan"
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
                placeholder={noRekeningPlaceholder(bank)}
                autoComplete="off"
                disabled={!bank}
              />
            </FormField>
          </div>

          {bank === BANK_LAINNYA && (
            <FormField label="Bank / E-Wallet Lainnya" htmlFor="nama_bank_lainnya">
              <Input
                id="nama_bank_lainnya"
                name="nama_bank_lainnya"
                prefix={<Landmark />}
                placeholder="Tulis nama bank atau e-wallet"
                autoComplete="off"
                autoFocus
              />
            </FormField>
          )}
        </FormSection>
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending}>
          {isPending ? 'Mendaftarkan…' : 'Daftarkan'}
        </Button>
      </footer>
    </form>
  )
}
