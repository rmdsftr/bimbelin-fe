import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useMenuPlacement } from '@/shared/hooks/useMenuPlacement'
import { Button, Chip, Input } from '@/shared/ui'
import { periodeLabel, periodePresetOptions, type PeriodeFilter as Periode } from '../labels'
import styles from './PeriodeFilter.module.css'

type PeriodeFilterProps = {
  value: Periode
  onChange: (value: Periode) => void
}

export function PeriodeFilter({ value, onChange }: PeriodeFilterProps) {
  const [open, setOpen] = useState(false)
  const [dari, setDari] = useState('')
  const [sampai, setSampai] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const menuId = useId()
  useMenuPlacement(open, root, menu)
  const dariId = useId()
  const sampaiId = useId()
  const invalid = Boolean(dari && sampai && dari > sampai)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const toggle = () => {
    if (!open) {
      setDari(value.preset === 'rentang' ? value.dari : '')
      setSampai(value.preset === 'rentang' ? value.sampai : '')
    }
    setOpen((o) => !o)
  }

  const apply = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (invalid || (!dari && !sampai)) return
    onChange({ preset: 'rentang', dari, sampai })
    setOpen(false)
  }

  return (
    <div ref={root} className={styles.root}>
      <Chip
        selected={value.preset !== 'semua'}
        className={styles.trigger}
        onClick={toggle}
        aria-pressed={undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
      >
        <span className={styles.label}>Periode:</span>
        <span className={styles.value}>{periodeLabel(value)}</span>
        <ChevronDown className={styles.chevron} />
      </Chip>

      {open && (
        <div ref={menu} id={menuId} className={styles.menu} role="dialog" aria-label="Periode">
          <div role="menu" aria-label="Pilihan periode">
            {periodePresetOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={value.preset === option.value}
                className={styles.option}
                onClick={() => {
                  onChange({ preset: option.value })
                  setOpen(false)
                }}
              >
                <Check className={styles.check} />
                {option.label}
              </button>
            ))}
          </div>

          <form className={styles.range} onSubmit={apply} noValidate>
            <p className={styles.rangeTitle}>Pilih tanggal</p>
            <label className={styles.rangeField} htmlFor={dariId}>
              <span>Dari</span>
              <Input id={dariId} type="date" value={dari} max={sampai || undefined} onChange={(e) => setDari(e.target.value)} />
            </label>
            <label className={styles.rangeField} htmlFor={sampaiId}>
              <span>Sampai</span>
              <Input
                id={sampaiId}
                type="date"
                value={sampai}
                min={dari || undefined}
                onChange={(e) => setSampai(e.target.value)}
                aria-invalid={invalid || undefined}
              />
            </label>
            {invalid && <p className={styles.error}>Tanggal akhir tidak boleh sebelum tanggal awal</p>}
            <Button type="submit" className={styles.apply} disabled={invalid || (!dari && !sampai)}>
              Terapkan
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}
