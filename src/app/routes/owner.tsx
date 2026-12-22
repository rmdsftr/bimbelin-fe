import type { RouteObject } from 'react-router'
import { OwnerDashboardPage } from '@/modules/dashboard'
import { RequireRole } from '../guards'

export const ownerRoutes: RouteObject = {
  path: '/owner',
  element: <RequireRole role="owner" />,
  children: [{ index: true, element: <OwnerDashboardPage /> }],
}
