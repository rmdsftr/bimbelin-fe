import { useSearchParams } from 'react-router'
import { TabPanel, Tabs } from '@/shared/ui'
import { JenjangSection } from '../components/JenjangSection'
import { MapelSection } from '../components/MapelSection'
import { MateriSection } from '../components/MateriSection'
import styles from './BahanAjarPage.module.css'

type TabValue = 'master' | 'materi'

const TABS: { value: TabValue; label: string }[] = [
  { value: 'master', label: 'Data Master' },
  { value: 'materi', label: 'Materi Pembelajaran' },
]

const TABS_ID = 'bahan-ajar'

export function BahanAjarPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: TabValue = searchParams.get('tab') === 'materi' ? 'materi' : 'master'

  const mapelId = searchParams.get('mapel') ?? undefined

  const updateParams = (tab: TabValue, mapel?: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', tab)
        if (mapel) next.set('mapel', mapel)
        else next.delete('mapel')
        return next
      },
      { replace: true },
    )

  const changeTab = (value: TabValue) => updateParams(value)

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1 className={styles.title}>Bahan Ajar</h1>
        <p className={styles.subtitle}>Kelola data master dan materi pembelajaran di Bimbel.in.</p>
      </header>

      <Tabs id={TABS_ID} tabs={TABS} value={tab} onChange={changeTab} aria-label="Bagian bahan ajar" />

      {tab === 'master' ? (
        <TabPanel id={TABS_ID} value="master" className={styles.panel}>
          <JenjangSection />
          <MapelSection onOpenMateri={(mapel) => updateParams('materi', mapel.id)} />
        </TabPanel>
      ) : (
        <TabPanel id={TABS_ID} value="materi" className={styles.panel}>
          <MateriSection mapelId={mapelId} onMapelChange={(mapel) => updateParams('materi', mapel)} />
        </TabPanel>
      )}
    </div>
  )
}
