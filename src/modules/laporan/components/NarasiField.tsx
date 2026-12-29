import { lazy, Suspense } from 'react'
import { FormField } from '@/shared/components'
import { Skeleton } from '@/shared/ui'
import { toNarasiBerjalan } from '../narasi'
import styles from './NarasiField.module.css'
import { NarasiTeks } from './NarasiTeks'
import { TombolTebal } from './TombolTebal'

const NarasiEditor = lazy(() => import('./NarasiEditor'))

type NarasiFieldProps = {
  id: string
  value: string
  streaming?: boolean
  error?: string
  onChange: (narasi: string) => void
}

export function NarasiField({ id, value, streaming = false, error, onChange }: NarasiFieldProps) {
  const pratinjau = (
    <FormField label="Narasi" htmlFor={id} action={<TombolTebal />}>
      {value ? (
        <div className={styles.kotak} aria-busy="true">
          <div className={styles.isi}>
            <NarasiTeks teks={streaming ? toNarasiBerjalan(value) : value.trim()} />
          </div>
        </div>
      ) : (
        <div className={styles.skeleton} aria-busy="true">
          <Skeleton height={14} />
          <Skeleton height={14} />
          <Skeleton height={14} width="80%" />
          <Skeleton height={14} width="60%" />
        </div>
      )}
    </FormField>
  )

  if (streaming) return pratinjau

  return (
    <Suspense fallback={pratinjau}>
      <NarasiEditor id={id} value={value} error={error} onChange={onChange} />
    </Suspense>
  )
}
