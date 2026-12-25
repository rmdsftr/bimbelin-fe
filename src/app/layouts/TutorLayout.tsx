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
      footer={({ compact }) => (
        <UserMenu
          nama={user?.nama ?? ''}
          roleLabel="Tutor"
          foto={user?.foto}
          compact={compact}
          onLogout={logout}
          isLoggingOut={isPending}
        />
      )}
    />
  )
}
