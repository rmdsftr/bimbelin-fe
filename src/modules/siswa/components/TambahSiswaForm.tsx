import { useState, type FormEvent } from 'react'
import { GraduationCap, IdCard, Mail, Phone, Presentation, School, Tag, User, UserRound } from 'lucide-react'
import { useJenjangList } from '@/modules/bahan-ajar'
import { FormField, FormSection } from '@/shared/components'
import { fieldErrorId, NICKNAME_MAX } from '@/shared/lib/form'
import { Button, Combobox, Input, Select, Skeleton, Textarea } from '@/shared/ui'
import { useCreateSiswa, useSekolahSuggestions, useUpdateSiswa } from '../hooks'
import type { SiswaDetail, SiswaInput } from '../types'
import styles from './TambahSiswaForm.module.css'

type TambahSiswaFormProps = {
  onCancel: () => void
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

type SiswaFormProps = {
  siswa?: SiswaDetail
  submit: (input: SiswaInput) => void
  fieldErrors: Partial<Record<keyof SiswaInput, string>>
  clearFieldError: (field: keyof SiswaInput) => void
  isPending: boolean
  onCancel: () => void
}

const kelasRange = (min: number | null, max: number | null) => {
  const from = min ?? 1
  const to = max ?? 12
  return Array.from({ length: to - from + 1 }, (_, i) => String(from + i))
}

const invalidProps = (id: string, error?: string) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? fieldErrorId(id) : undefined,
})

function SiswaForm({ siswa, submit, fieldErrors, clearFieldError, isPending, onCancel }: SiswaFormProps) {
  const { jenjang: jenjangList, isPending: jenjangLoading } = useJenjangList()
  const [jenjang, setJenjang] = useState(siswa?.jenjangId ?? '')
  const jenjangOptions = jenjangList.map((item) => ({ value: item.id, label: item.jenjang }))
  const selectedJenjang = jenjangList.find((item) => item.id === jenjang)
  const kelasOptions = selectedJenjang
    ? kelasRange(selectedJenjang.kelasMin, selectedJenjang.kelasMax).map((value) => ({
        value,
        label: `Kelas ${value}`,
      }))
    : []
  const [kelas, setKelas] = useState(siswa?.kelas ?? '')
  const [sekolah, setSekolah] = useState(siswa?.sekolah ?? '')
  const [sekolahTouched, setSekolahTouched] = useState(false)
  const { sekolah: sekolahOptions } = useSekolahSuggestions(sekolah, sekolahTouched)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (name: string) => String(form.get(name) ?? '')
    submit({
      nama: text('nama'),
      nickname: text('nickname'),
      jenjangId: jenjang,
      kelas,
      sekolah,
      nisn: text('nisn'),
      namaWali: text('nama_wali'),
      noHpWali: text('no_hp_wali'),
      emailWali: text('email_wali'),
      alamat: text('alamat'),
      catatan: text('catatan'),
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.body}>
        <FormSection title="Data Siswa">
          <FormField label="Nama" htmlFor="nama_siswa" error={fieldErrors.nama}>
            <Input
              id="nama_siswa"
              name="nama"
              prefix={<User />}
              placeholder="Nama lengkap siswa"
              autoComplete="off"
              maxLength={100}
              defaultValue={siswa?.nama}
              autoFocus
              onChange={() => clearFieldError('nama')}
              {...invalidProps('nama_siswa', fieldErrors.nama)}
            />
          </FormField>

          <FormField label="Nama Panggilan" htmlFor="nickname_siswa" error={fieldErrors.nickname}>
            <Input
              id="nickname_siswa"
              name="nickname"
              prefix={<Tag />}
              placeholder="Nama panggilan"
              autoComplete="off"
              maxLength={NICKNAME_MAX}
              defaultValue={siswa?.nickname}
              onChange={() => clearFieldError('nickname')}
              {...invalidProps('nickname_siswa', fieldErrors.nickname)}
            />
          </FormField>

          <FormField label="NISN (opsional)" htmlFor="nisn_siswa" error={fieldErrors.nisn}>
            <Input
              id="nisn_siswa"
              name="nisn"
              inputMode="numeric"
              prefix={<IdCard />}
              placeholder="Nomor Induk Siswa Nasional"
              autoComplete="off"
              maxLength={10}
              defaultValue={siswa?.nisn}
              onChange={() => clearFieldError('nisn')}
              {...invalidProps('nisn_siswa', fieldErrors.nisn)}
            />
          </FormField>

          <div className={styles.row}>
            <FormField label="Jenjang" htmlFor="jenjang_siswa" error={fieldErrors.jenjangId}>
              {jenjangLoading ? (
                <Skeleton height="var(--control-height)" className={styles.controlSkeleton} />
              ) : (
                <Select
                  id="jenjang_siswa"
                  prefix={<GraduationCap />}
                  placeholder={jenjangOptions.length ? 'Pilih jenjang' : 'Belum ada jenjang'}
                  options={jenjangOptions}
                  value={jenjang}
                  onChange={(value) => {
                    setJenjang(value)
                    clearFieldError('jenjangId')
                    const next = jenjangList.find((item) => item.id === value)
                    if (next && !kelasRange(next.kelasMin, next.kelasMax).includes(kelas)) setKelas('')
                  }}
                  invalid={Boolean(fieldErrors.jenjangId)}
                  aria-describedby={fieldErrors.jenjangId ? fieldErrorId('jenjang_siswa') : undefined}
                />
              )}
            </FormField>

            <FormField label="Kelas" htmlFor="kelas_siswa" error={fieldErrors.kelas}>
              <Select
                id="kelas_siswa"
                prefix={<Presentation />}
                placeholder={selectedJenjang ? 'Pilih kelas' : 'Pilih jenjang dulu'}
                emptyText="Pilih jenjang dulu"
                options={kelasOptions}
                value={kelas}
                onChange={(value) => {
                  setKelas(value)
                  clearFieldError('kelas')
                }}
                invalid={Boolean(fieldErrors.kelas)}
                aria-describedby={fieldErrors.kelas ? fieldErrorId('kelas_siswa') : undefined}
              />
            </FormField>
          </div>

          <FormField label="Sekolah" htmlFor="sekolah_siswa" error={fieldErrors.sekolah}>
            <Combobox
              id="sekolah_siswa"
              name="sekolah"
              prefix={<School />}
              placeholder="Nama sekolah"
              autoComplete="off"
              maxLength={100}
              value={sekolah}
              onChange={(value) => {
                setSekolah(value)
                clearFieldError('sekolah')
              }}
              options={sekolahOptions}
              onFocus={() => setSekolahTouched(true)}
              {...invalidProps('sekolah_siswa', fieldErrors.sekolah)}
            />
          </FormField>
        </FormSection>

        <FormSection title="Data Wali Siswa">
          <div className={styles.row}>
            <FormField label="Nama Wali (opsional)" htmlFor="nama_wali">
              <Input
                id="nama_wali"
                name="nama_wali"
                prefix={<UserRound />}
                placeholder="Nama lengkap wali"
                autoComplete="off"
                maxLength={100}
                defaultValue={siswa?.wali.nama}
              />
            </FormField>

            <FormField label="No. HP Wali (opsional)" htmlFor="no_hp_wali" error={fieldErrors.noHpWali}>
              <Input
                id="no_hp_wali"
                name="no_hp_wali"
                type="tel"
                prefix={<Phone />}
                placeholder="08xxxxxxxxxx"
                autoComplete="off"
                maxLength={20}
                defaultValue={siswa?.wali.noHp}
                onChange={() => clearFieldError('noHpWali')}
                {...invalidProps('no_hp_wali', fieldErrors.noHpWali)}
              />
            </FormField>
          </div>

          <FormField label="Email Wali (opsional)" htmlFor="email_wali" error={fieldErrors.emailWali}>
            <Input
              id="email_wali"
              name="email_wali"
              type="email"
              prefix={<Mail />}
              placeholder="nama@email.com"
              autoComplete="off"
              maxLength={150}
              defaultValue={siswa?.wali.email}
              onChange={() => clearFieldError('emailWali')}
              {...invalidProps('email_wali', fieldErrors.emailWali)}
            />
          </FormField>

          <FormField label="Alamat (opsional)" htmlFor="alamat_wali">
            <Textarea id="alamat_wali" name="alamat" placeholder="Alamat lengkap" defaultValue={siswa?.wali.alamat} />
          </FormField>
        </FormSection>

        <FormSection title="Catatan">
          <FormField label="Catatan" htmlFor="catatan_siswa">
            <Textarea
              id="catatan_siswa"
              name="catatan"
              placeholder="Catatan tambahan tentang siswa (opsional)"
              defaultValue={siswa?.catatan}
            />
          </FormField>
        </FormSection>
      </div>

      <footer className={styles.footer}>
        <Button variant="outline" onClick={onCancel} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" loading={isPending}>
          {isPending ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </footer>
    </form>
  )
}

export function TambahSiswaForm({ onCancel, onSuccess, onError }: TambahSiswaFormProps) {
  const form = useCreateSiswa({ onSuccess, onError })
  return <SiswaForm {...form} onCancel={onCancel} />
}

type EditSiswaFormProps = TambahSiswaFormProps & {
  siswa: SiswaDetail
}

export function EditSiswaForm({ siswa, onCancel, onSuccess, onError }: EditSiswaFormProps) {
  const form = useUpdateSiswa(siswa, { onSuccess, onError })
  return <SiswaForm {...form} siswa={siswa} onCancel={onCancel} />
}
