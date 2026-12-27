import type { RouteObject } from 'react-router'
import { TutorBahanAjarPage } from '@/modules/bahan-ajar'
import { TutorDashboardPage } from '@/modules/dashboard'
import { TutorPertemuanDetailPage, TutorPertemuanPage } from '@/modules/pertemuan'
import { TutorSiswaMapelPage } from '@/modules/siswa'
import { PembayaranPage, TutorHonorDetailPage } from '@/modules/tagihan'
import { ProfilPage } from '@/modules/users'
import { RequireRole } from '../guards'
import { TutorLayout } from '../layouts/TutorLayout'

export const tutorRoutes: RouteObject = {
  path: '/tutor',
  element: <RequireRole roles={['tutor', 'owner']} />,
  children: [
    {
      element: <TutorLayout />,
      children: [
        { index: true, element: <TutorDashboardPage /> },
        { path: 'profil', element: <ProfilPage /> },
        { path: 'siswa-mapel', element: <TutorSiswaMapelPage /> },
        { path: 'bahan-ajar', element: <TutorBahanAjarPage /> },
        { path: 'pertemuan', element: <TutorPertemuanPage /> },
        { path: 'pertemuan/:id', element: <TutorPertemuanDetailPage /> },
        { path: 'honor', element: <PembayaranPage /> },
        { path: 'honor/:id', element: <TutorHonorDetailPage /> },
      ],
    },
  ],
}
