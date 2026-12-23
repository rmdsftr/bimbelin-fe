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
      footer={({ compact }) => (
        <UserMenu
          nama={user?.nama ?? ''}
          roleLabel="Owner"
          foto={user?.foto}
          compact={compact}
          onLogout={logout}
          isLoggingOut={isPending}
        />
      )}
    />
  )
}
