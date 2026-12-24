import { useSearchParams } from 'react-router'
import { TabPanel, Tabs } from '@/shared/ui'
import { JenjangSection } from '../components/JenjangSection'
import { MapelSection } from '../components/MapelSection'
import { MateriSection } from '../components/MateriSection'
import { TutorSection } from '../components/TutorSection'
import type { MapelStatus } from '../types'
import styles from './BahanAjarPage.module.css'

type TabValue = 'master' | 'materi' | 'tutor'

const TABS: { value: TabValue; label: string }[] = [
  { value: 'master', label: 'Data Master' },
  { value: 'materi', label: 'Materi Pembelajaran' },
  { value: 'tutor', label: 'Tutor' },
]

const TABS_ID = 'bahan-ajar'

export function BahanAjarPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: TabValue = tabParam === 'materi' || tabParam === 'tutor' ? tabParam : 'master'

  const mapelId = searchParams.get('mapel') ?? undefined
  const status: MapelStatus = searchParams.get('status') === 'nonaktif' ? 'nonaktif' : 'aktif'

  const updateParams = (tab: TabValue, filters: { mapel?: string; status?: MapelStatus } = {}) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', tab)
        if (filters.mapel) next.set('mapel', filters.mapel)
        else next.delete('mapel')
        if (filters.status) next.set('status', filters.status)
        else next.delete('status')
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

      {tab === 'master' && (
        <TabPanel id={TABS_ID} value="master" className={styles.panel}>
          <JenjangSection />
          <MapelSection
            onOpenMateri={(mapel) => updateParams('materi', { mapel: mapel.id, status: mapel.status })}
            onOpenTutor={(mapel) => updateParams('tutor', { mapel: mapel.id, status: mapel.status })}
          />
        </TabPanel>
      )}
      {tab === 'materi' && (
        <TabPanel id={TABS_ID} value="materi" className={styles.panel}>
          <MateriSection
            mapelId={mapelId}
            status={status}
            onMapelChange={(mapel) => updateParams('materi', { mapel, status })}
            onStatusChange={(status) => updateParams('materi', { mapel: mapelId, status })}
          />
        </TabPanel>
      )}
      {tab === 'tutor' && (
        <TabPanel id={TABS_ID} value="tutor" className={styles.panel}>
          <TutorSection
            mapelId={mapelId}
            status={status}
            onMapelChange={(mapel) => updateParams('tutor', { mapel, status })}
            onStatusChange={(status) => updateParams('tutor', { mapel: mapelId, status })}
          />
        </TabPanel>
      )}
    </div>
  )
}
