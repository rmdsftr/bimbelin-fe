import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import styles from './Breadcrumbs.module.css'

type BreadcrumbItem = {
  label: ReactNode
  to?: string
}

type BreadcrumbsProps = {
  items: BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.list}>
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <Fragment key={index}>
              <li className={styles.item}>
                {item.to && !last ? (
                  <Link to={item.to} className={styles.link}>
                    {item.label}
                  </Link>
                ) : (
                  <span className={styles.current} aria-current={last ? 'page' : undefined}>
                    {item.label}
                  </span>
                )}
              </li>
              {!last && (
                <li className={styles.separator} aria-hidden="true">
                  <ChevronRight />
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
