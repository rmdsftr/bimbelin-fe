import { Plus, Trash2 } from 'lucide-react'
import { Button, IconButton, Input } from '@/shared/ui'
import { tujuanInputId, type TujuanItem } from './tujuan'
import styles from './TujuanFields.module.css'

type TujuanFieldsProps = {
  items: TujuanItem[]
  autoFocusId: string | null
  invalid: boolean
  describedBy?: string
  onChange: (id: string, text: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
}

export function TujuanFields({
  items,
  autoFocusId,
  invalid,
  describedBy,
  onChange,
  onAdd,
  onRemove,
}: TujuanFieldsProps) {
  return (
    <div className={styles.fields}>
      <ol className={styles.list}>
        {items.map((item, index) => (
          <li key={item.id} className={styles.row}>
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <Input
              id={tujuanInputId(item.id)}
              className={styles.input}
              placeholder={`Tujuan ${index + 1}`}
              autoComplete="off"
              autoFocus={item.id === autoFocusId}
              maxLength={255}
              value={item.text}
              onChange={(e) => onChange(item.id, e.target.value)}
              aria-label={`Tujuan ${index + 1}`}
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
            />
            <IconButton
              aria-label={`Hapus tujuan ${index + 1}`}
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
        Tambah tujuan
      </Button>
    </div>
  )
}
