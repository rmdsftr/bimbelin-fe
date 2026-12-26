import { useSearchParams } from 'react-router'
import { TabPanel, Tabs } from '@/shared/ui'
import { CalonHonorSection } from '../components/CalonHonorSection'
import { CalonTagihanSection } from '../components/CalonTagihanSection'
import { HonorSection } from '../components/HonorSection'
import { TagihanSection } from '../components/TagihanSection'
import styles from './TagihanPage.module.css'

type TabValue = 'tagihan' | 'pembayaran'

const TABS: { value: TabValue; label: string }[] = [
  { value: 'tagihan', label: 'Pembayaran Tagihan Siswa' },
  { value: 'pembayaran', label: 'Pembayaran Honor Tutor' },
]

const TABS_ID = 'tagihan-pembayaran'

export function TagihanPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: TabValue = searchParams.get('tab') === 'pembayaran' ? 'pembayaran' : 'tagihan'

  const changeTab = (value: TabValue) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', value)
        return next
      },
      { replace: true },
    )

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Tagihan &amp; Honor</h1>
        <p className={styles.subtitle}>Kelola tagihan siswa dan pembayaran tutor di Bimbelin</p>
      </header>

      <Tabs id={TABS_ID} tabs={TABS} value={tab} onChange={changeTab} aria-label="Bagian tagihan dan honor" />

      {tab === 'tagihan' && (
        <TabPanel id={TABS_ID} value="tagihan" className={styles.panel}>
          <CalonTagihanSection />
          <hr className={styles.divider} />
          <TagihanSection />
        </TabPanel>
      )}
      {tab === 'pembayaran' && (
        <TabPanel id={TABS_ID} value="pembayaran" className={styles.panel}>
          <CalonHonorSection />
          <hr className={styles.divider} />
          <HonorSection />
        </TabPanel>
      )}
    </div>
  )
}
