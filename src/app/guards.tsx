import { useEffect, useRef } from 'react'
import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useLogout } from '@/modules/akun'
import { usersKeys, useSession, type Role } from '@/modules/users'
import { isUnauthenticated } from '@/shared/api'
import { toast } from '@/shared/lib/toast'

const homePath = (role: Role) => `/${role}`

function useLogoutOnUnauthenticated() {
  const queryClient = useQueryClient()
  const { logout } = useLogout()
  const logoutRef = useRef(logout)
  const handled = useRef(false)

  useEffect(() => {
    logoutRef.current = logout
  })

  useEffect(() => {
    const handle = (error: unknown) => {
      if (handled.current || !isUnauthenticated(error) || !queryClient.getQueryData(usersKeys.me())) return
      handled.current = true
      toast.error('Sesi kamu telah berakhir. Silakan login kembali.')
      logoutRef.current()
    }

    const unsubscribeQueries = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === 'updated' && event.action.type === 'error') handle(event.action.error)
    })
    const unsubscribeMutations = queryClient.getMutationCache().subscribe((event) => {
      if (event.type === 'updated' && event.action.type === 'error') handle(event.action.error)
    })

    return () => {
      unsubscribeQueries()
      unsubscribeMutations()
    }
  }, [queryClient])
}

export function RequireRole({ roles }: { roles: Role[] }) {
  useLogoutOnUnauthenticated()
  const { user, isPending } = useSession()
  const location = useLocation()

  if (isPending) return null
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (!roles.includes(user.role)) return <Navigate to={homePath(user.role)} replace />
  return <Outlet />
}

export function GuestOnly() {
  const { user, isPending } = useSession()
  const location = useLocation()
  const from = (location.state as { from?: Location } | null)?.from

  if (isPending) return null
  if (user) {
    const home = homePath(user.role)
    return <Navigate to={from?.pathname.startsWith(home) ? from : home} replace />
  }
  return <Outlet />
}

export function RoleRedirect() {
  const { user, isPending } = useSession()

  if (isPending) return null
  return <Navigate to={user ? homePath(user.role) : '/login'} replace />
}
