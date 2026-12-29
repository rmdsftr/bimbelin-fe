import { FileText, GraduationCap } from 'lucide-react'
import { useJenjangList } from '@/modules/bahan-ajar'
import { FormField } from '@/shared/components'
import { fieldErrorId } from '@/shared/lib/form'
import { Input, Select, Skeleton, Textarea } from '@/shared/ui'
import type { MateriBaruInput } from '../types'
import type { MateriPertemuanErrors } from '../validation'
import formStyles from './TambahPertemuanForm.module.css'

type MateriBaruFieldsProps = {
  value: MateriBaruInput
  onChange: (field: keyof MateriBaruInput, value: string) => void
  errors: MateriPertemuanErrors
}

const describedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)

export function MateriBaruFields({ value, onChange, errors }: MateriBaruFieldsProps) {
  const { jenjang, isPending } = useJenjangList()

  return (
    <>
      <FormField label="Topik" htmlFor="topik_materi_baru" error={errors.topik}>
        <Input
          id="topik_materi_baru"
          prefix={<FileText />}
          placeholder="Contoh: Aljabar Linear"
          autoComplete="off"
          autoFocus
          maxLength={150}
          value={value.topik}
          onChange={(e) => onChange('topik', e.target.value)}
          aria-invalid={errors.topik ? true : undefined}
          aria-describedby={describedBy('topik_materi_baru', errors.topik)}
        />
      </FormField>

      <FormField label="Jenjang" htmlFor="jenjang_materi_baru" error={errors.jenjangId}>
        {isPending ? (
          <Skeleton height="var(--control-height)" className={formStyles.controlSkeleton} />
        ) : (
          <Select
            id="jenjang_materi_baru"
            prefix={<GraduationCap />}
            options={jenjang.map((item) => ({ value: item.id, label: item.jenjang }))}
            value={value.jenjangId}
            onChange={(jenjangId) => onChange('jenjangId', jenjangId)}
            placeholder={jenjang.length ? 'Pilih jenjang' : 'Belum ada jenjang'}
            invalid={Boolean(errors.jenjangId)}
            aria-describedby={describedBy('jenjang_materi_baru', errors.jenjangId)}
          />
        )}
      </FormField>

      <FormField label="Deskripsi (opsional)" htmlFor="deskripsi_materi_baru">
        <Textarea
          id="deskripsi_materi_baru"
          placeholder="Ringkasan singkat isi materi"
          value={value.deskripsi}
          onChange={(e) => onChange('deskripsi', e.target.value)}
        />
      </FormField>
    </>
  )
}
