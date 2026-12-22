import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { useSession, type Role } from '@/modules/users'

const homePath = (role: Role) => `/${role}`

export function RequireRole({ role }: { role: Role }) {
  const { user, isPending } = useSession()
  const location = useLocation()

  if (isPending) return null
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (user.role !== role) return <Navigate to={homePath(user.role)} replace />
  return <Outlet />
}

export function GuestOnly() {
  const { user, isPending } = useSession()
  const location = useLocation()
  const from = (location.state as { from?: Location } | null)?.from

  if (isPending) return null
  if (user) return <Navigate to={from ?? homePath(user.role)} replace />
  return <Outlet />
}

export function RoleRedirect() {
  const { user, isPending } = useSession()

  if (isPending) return null
  return <Navigate to={user ? homePath(user.role) : '/login'} replace />
}
