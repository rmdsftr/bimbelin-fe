import { BookOpenText, CalendarCheck, LayoutDashboard, Wallet } from 'lucide-react'
import type { NavItem } from '@/shared/layouts'

export const tutorNav: NavItem[] = [
  { to: '/tutor', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tutor/bahan-ajar', label: 'Bahan Ajar', icon: BookOpenText },
  { to: '/tutor/pertemuan', label: 'Pertemuan', icon: CalendarCheck },
  { to: '/tutor/pembayaran', label: 'Pembayaran', icon: Wallet },
]
