import { Plus, Trash2 } from 'lucide-react'
import { Button, IconButton, Input } from '@/shared/ui'
import { KOMPONEN_PENILAIAN_MAX } from '../validation'
import { komponenInputId, type KomponenManualItem } from './komponen'
import styles from './KomponenManualFields.module.css'

type KomponenManualFieldsProps = {
  items: KomponenManualItem[]
  autoFocusId: string | null
  invalid: boolean
  describedBy?: string
  onChange: (id: string, text: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
}

export function KomponenManualFields({
  items,
  autoFocusId,
  invalid,
  describedBy,
  onChange,
  onAdd,
  onRemove,
}: KomponenManualFieldsProps) {
  return (
    <div className={styles.fields}>
      <ol className={styles.list}>
        {items.map((item, index) => (
          <li key={item.id} className={styles.row}>
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <Input
              id={komponenInputId(item.id)}
              className={styles.input}
              placeholder={`Komponen ${index + 1}`}
              autoComplete="off"
              autoFocus={item.id === autoFocusId}
              maxLength={KOMPONEN_PENILAIAN_MAX}
              value={item.text}
              onChange={(e) => onChange(item.id, e.target.value)}
              aria-label={`Komponen ${index + 1}`}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
            />
            <IconButton
              aria-label={`Hapus komponen ${index + 1}`}
              className={styles.remove}
              disabled={items.length === 1}
              onClick={() => onRemove(item.id)}
            >
              <Trash2 />
            </IconButton>
          </li>
        ))}
      </ol>
      <Button variant="ghost" className={styles.add} onClick={onAdd}>
        <Plus />
        Tambah komponen
      </Button>
    </div>
  )
}
