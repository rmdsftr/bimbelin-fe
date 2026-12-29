import styles from './NameSummary.module.css'

type NameSummaryProps = {
  names: string[]
  search?: string
}

const pickName = (names: string[], search: string) => {
  const keyword = search.trim().toLowerCase()
  return (keyword && names.find((name) => name.toLowerCase().includes(keyword))) || names[0]
}

export function NameSummary({ names, search = '' }: NameSummaryProps) {
  return (
    <span className={styles.summary}>
      <span className={styles.name}>{pickName(names, search)}</span>
      {names.length > 1 && (
        <span className={styles.count}>
          +{names.length - 1}
          <span className={styles.srOnly}> lainnya</span>
        </span>
      )}
    </span>
  )
}
