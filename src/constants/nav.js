import {
  Users,
  Briefcase,
  CreditCard,
  AlertTriangle,
} from 'lucide-react'

export const NAV_ITEMS = [
  { label: 'Manage Lawyers',   path: '/lawyers',         icon: Users },
  { label: 'Public Services',  path: '/services',        icon: Briefcase },
  { label: 'Payments',         path: '/payments',        icon: CreditCard },
  { label: 'Disputes',         path: '/disputes',        icon: AlertTriangle },
]
