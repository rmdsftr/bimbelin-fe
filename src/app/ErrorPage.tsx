import { isRouteErrorResponse, useRouteError } from 'react-router'
import ilustrasi from '@/assets/error.png'
import { toErrorMessage } from '@/shared/api'
import { Button } from '@/shared/ui'
import styles from './ErrorPage.module.css'

export function ErrorPage() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <img src={ilustrasi} alt="" width={300} height={200} className={styles.ilustrasi} />
        {notFound ? (
          <>
            <h1 className={styles.title}>Error 404: Halaman Tidak Ditemukan</h1>
            <p className={styles.message}>Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
          </>
        ) : (
          <>
            <h1 className={styles.title}>Server Bimbel.in lagi down nih </h1>
            <p className={styles.message}>{toErrorMessage(error)}</p>
          </>
        )}
        <Button variant="secondary" className={styles.reload} onClick={() => window.location.reload()}>
          Muat Ulang
        </Button>
      </div>
    </main>
  )
}
