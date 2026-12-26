import { Building2, User } from 'lucide-react'
import { useLogout } from '@/modules/akun'
import { useMe } from '@/modules/users'
import { UserMenu } from '@/shared/components'
import { AppShell } from '@/shared/layouts'
import { tutorNav } from '../navigation/tutor'

export function TutorLayout() {
  const { data: user } = useMe()
  const { logout, isPending } = useLogout()

  return (
    <AppShell
      items={tutorNav}
      footer={({ compact, closeDrawer }) => (
        <UserMenu
          nama={user?.nama ?? ''}
          roleLabel="Tutor"
          foto={user?.foto}
          compact={compact}
          items={[
            { to: '/tutor/profil', label: 'Profil', icon: User },
            ...(user?.role === 'owner' ? [{ to: '/owner', label: 'Menu Owner', icon: Building2 }] : []),
          ]}
          onNavigate={closeDrawer}
          onLogout={logout}
          isLoggingOut={isPending}
        />
      )}
    />
  )
}
