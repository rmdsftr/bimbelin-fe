import type { LucideIcon } from 'lucide-react'
import defaultImage from '@/assets/empty.png'
import styles from './EmptyState.module.css'

type EmptyStateProps = {
  title?: string
  description: string
  image?: string | null
  icon?: LucideIcon
}

export function EmptyState({ title, description, image = defaultImage, icon: Icon }: EmptyStateProps) {
  return (
    <div className={styles.root}>
      {Icon ? (
        <Icon className={styles.icon} aria-hidden="true" />
      ) : (
        image && <img src={image} alt="" width={240} className={styles.ilustrasi} />
      )}
      {title && <p className={styles.title}>{title}</p>}
      <p>{description}</p>
    </div>
  )
}
