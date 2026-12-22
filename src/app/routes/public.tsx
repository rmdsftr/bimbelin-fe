import type { RouteObject } from 'react-router'
import { LoginPage } from '@/modules/akun'
import { AuthLayout } from '@/shared/layouts'
import { GuestOnly, RoleRedirect } from '../guards'

export const publicRoutes: RouteObject[] = [
  { path: '/', element: <RoleRedirect /> },
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
    ],
  },
]
