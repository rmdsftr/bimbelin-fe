import { useId, type ReactNode } from 'react'
import styles from './SectionCard.module.css'

type SectionCardProps = {
  title: string
  description?: string
  action?: ReactNode
  compactAction?: boolean
  children: ReactNode
}

export function SectionCard({ title, description, action, compactAction, children }: SectionCardProps) {
  const titleId = useId()

  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {action && <div className={compactAction ? styles.compactAction : styles.action}>{action}</div>}
      </header>
      {children}
    </section>
  )
}
