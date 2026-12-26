import { Presentation, User } from 'lucide-react'
import { useLogout } from '@/modules/akun'
import { useMe } from '@/modules/users'
import { UserMenu } from '@/shared/components'
import { AppShell } from '@/shared/layouts'
import { ownerNav } from '../navigation/owner'

export function OwnerLayout() {
  const { data: user } = useMe()
  const { logout, isPending } = useLogout()

  return (
    <AppShell
      items={ownerNav}
      footer={({ compact, closeDrawer }) => (
        <UserMenu
          nama={user?.nama ?? ''}
          roleLabel="Owner"
          foto={user?.foto}
          compact={compact}
          items={[
            { to: '/owner/profil', label: 'Profil', icon: User },
            { to: '/tutor', label: 'Menu Tutor', icon: Presentation },
          ]}
          onNavigate={closeDrawer}
          onLogout={logout}
          isLoggingOut={isPending}
        />
      )}
    />
  )
}
