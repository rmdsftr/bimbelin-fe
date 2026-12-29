import type { RouteObject } from 'react-router'
import { LoginPage } from '@/modules/akun'
import { AuthLayout } from '@/shared/layouts'
import { GuestOnly } from '../guards'
import { WelcomePage } from '../WelcomePage'

export const publicRoutes: RouteObject[] = [
  {
    element: <GuestOnly />,
    children: [
      { path: '/', element: <WelcomePage /> },
      {
        element: <AuthLayout />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
    ],
  },
]
