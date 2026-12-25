import {
  BookOpenText,
  CalendarCheck,
  GraduationCap,
  History,
  LayoutDashboard,
  ReceiptText,
  UserCog,
} from 'lucide-react'
import type { NavItem } from '@/shared/layouts'

export const ownerNav: NavItem[] = [
  { to: '/owner', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/owner/akun', label: 'Kelola Akun', icon: UserCog },
  { to: '/owner/siswa', label: 'Data Siswa', icon: GraduationCap },
  { to: '/owner/bahan-ajar', label: 'Bahan Ajar', icon: BookOpenText },
  { to: '/owner/pertemuan', label: 'Pertemuan', icon: CalendarCheck },
  { to: '/owner/tagihan', label: 'Tagihan & Pembayaran', icon: ReceiptText },
  { to: '/owner/log-aktivitas', label: 'Log Aktivitas', icon: History },
]
