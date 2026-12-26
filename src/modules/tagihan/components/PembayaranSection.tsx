import styles from './TagihanSection.module.css'

export function PembayaranSection() {
  return (
    <section className={styles.section} aria-labelledby="pembayaran-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="pembayaran-title" className={styles.title}>
            Pembayaran
          </h2>
          <p className={styles.description}>Kelola pembayaran honor tutor</p>
        </div>
      </header>
    </section>
  )
}
