import type { RouteObject } from 'react-router'
import { TutorBahanAjarPage } from '@/modules/bahan-ajar'
import { TutorDashboardPage } from '@/modules/dashboard'
import { TutorPertemuanDetailPage, TutorPertemuanPage } from '@/modules/pertemuan'
import { PembayaranPage, TutorHonorDetailPage } from '@/modules/tagihan'
import { RequireRole } from '../guards'
import { TutorLayout } from '../layouts/TutorLayout'

export const tutorRoutes: RouteObject = {
  path: '/tutor',
  element: <RequireRole role="tutor" />,
  children: [
    {
      element: <TutorLayout />,
      children: [
        { index: true, element: <TutorDashboardPage /> },
        { path: 'bahan-ajar', element: <TutorBahanAjarPage /> },
        { path: 'pertemuan', element: <TutorPertemuanPage /> },
        { path: 'pertemuan/:id', element: <TutorPertemuanDetailPage /> },
        { path: 'honor', element: <PembayaranPage /> },
        { path: 'honor/:id', element: <TutorHonorDetailPage /> },
      ],
    },
  ],
}
