import { useId, type ReactNode } from 'react'
import styles from './FormSection.module.css'

type FormSectionProps = {
  title: string
  children: ReactNode
}

export function FormSection({ title, children }: FormSectionProps) {
  const titleId = useId()

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.title}>
        {title}
      </h3>
      <div className={styles.content}>{children}</div>
    </section>
  )
}
