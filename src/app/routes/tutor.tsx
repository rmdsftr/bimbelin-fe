import type { RouteObject } from 'react-router'
import { TutorDashboardPage } from '@/modules/dashboard'
import { RequireRole } from '../guards'

export const tutorRoutes: RouteObject = {
  path: '/tutor',
  element: <RequireRole role="tutor" />,
  children: [{ index: true, element: <TutorDashboardPage /> }],
}
