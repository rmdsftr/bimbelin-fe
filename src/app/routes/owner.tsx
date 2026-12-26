import type { RouteObject } from 'react-router'
import { BahanAjarPage } from '@/modules/bahan-ajar'
import { OwnerDashboardPage } from '@/modules/dashboard'
import { LogAktivitasPage } from '@/modules/log-aktivitas'
import { PertemuanDetailPage, PertemuanPage } from '@/modules/pertemuan'
import { DataSiswaPage, SiswaDetailPage } from '@/modules/siswa'
import { HonorDetailPage, TagihanDetailPage, TagihanPage } from '@/modules/tagihan'
import { AkunDetailPage, KelolaAkunPage, ProfilPage } from '@/modules/users'
import { RequireRole } from '../guards'
import { OwnerLayout } from '../layouts/OwnerLayout'

export const ownerRoutes: RouteObject = {
  path: '/owner',
  element: <RequireRole roles={['owner']} />,
  children: [
    {
      element: <OwnerLayout />,
      children: [
        { index: true, element: <OwnerDashboardPage /> },
        { path: 'profil', element: <ProfilPage /> },
        { path: 'akun', element: <KelolaAkunPage /> },
        { path: 'akun/:id', element: <AkunDetailPage /> },
        { path: 'siswa', element: <DataSiswaPage /> },
        { path: 'siswa/:id', element: <SiswaDetailPage /> },
        { path: 'bahan-ajar', element: <BahanAjarPage /> },
        { path: 'pertemuan', element: <PertemuanPage /> },
        { path: 'pertemuan/:id', element: <PertemuanDetailPage /> },
        { path: 'tagihan', element: <TagihanPage /> },
        { path: 'tagihan/:id', element: <TagihanDetailPage /> },
        { path: 'tagihan/honor/:id', element: <HonorDetailPage /> },
        { path: 'log-aktivitas', element: <LogAktivitasPage /> },
      ],
    },
  ],
}
