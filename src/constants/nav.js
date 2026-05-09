import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  CreditCard,
  AlertTriangle,
  BarChart2,
  TrendingUp,
  Settings,
} from 'lucide-react'

export const NAV_ITEMS = [
  { label: 'Dashboard',        path: '/',                icon: LayoutDashboard },
  { label: 'Manage Lawyers',   path: '/lawyers',         icon: Users },
  { label: 'Public Services',  path: '/services',        icon: Briefcase },
  { label: 'Contracts',        path: '/contracts',       icon: FileText },
  { label: 'Payments',         path: '/payments',        icon: CreditCard },
  { label: 'Disputes',         path: '/disputes',        icon: AlertTriangle },
  { label: 'Reports',          path: '/reports',         icon: BarChart2 },
  { label: 'Analytics',        path: '/analytics',       icon: TrendingUp },
  { label: 'Settings',         path: '/settings',        icon: Settings },
]
