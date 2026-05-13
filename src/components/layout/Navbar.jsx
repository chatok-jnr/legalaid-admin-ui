import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, Bell, ChevronDown, User, LogOut, Settings, CheckCheck } from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { cn, initials } from '../../utils/helpers'
import { NAV_ITEMS } from '../../constants/nav'

const ADMIN = { name: 'Admin User', email: 'admin@legalaid.com', role: 'Super Admin' }

function BreadcrumbNav() {
  const location = useLocation()
  const current =
    NAV_ITEMS.find((n) => location.pathname.startsWith(n.path))
    ?? (location.pathname.startsWith('/profile') ? { label: 'Profile' } : null)
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span className="text-text-muted">LegalAid</span>
      <span className="text-text-muted">/</span>
      <span className="text-text-primary font-medium">{current?.label ?? 'Page'}</span>
    </div>
  )
}

function NotificationsDropdown({ onClose }) {
  const { notifications, markNotificationRead, markAllRead } = useAppStore()
  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="absolute right-0 top-full mt-2 w-80 card shadow-dropdown animate-fade-in z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-bg-border">
        <div>
          <p className="text-sm font-medium text-text-primary">Notifications</p>
          {unread > 0 && <p className="text-xs text-text-muted">{unread} unread</p>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-primary hover:text-primary-hover transition-colors">
            <CheckCheck size={13} />
            Mark all read
          </button>
        )}
      </div>
      <ul className="max-h-72 overflow-y-auto">
        {notifications.map((n) => (
          <li
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={cn(
              'px-4 py-3 cursor-pointer hover:bg-bg-elevated transition-colors border-b border-bg-border/50 last:border-0',
              !n.read && 'bg-primary/5'
            )}
          >
            <div className="flex items-start gap-2">
              {!n.read && <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-primary" />}
              <div className={cn(!n.read ? '' : 'pl-3.5')}>
                <p className="text-xs font-medium text-text-primary">{n.title}</p>
                <p className="text-xs text-text-muted mt-0.5">{n.desc}</p>
                <p className="text-xs text-text-muted/60 mt-1">{n.time}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProfileDropdown({ onClose }) {
  const navigate = useNavigate()

  const go = (path) => {
    navigate(path)
    onClose()
  }

  return (
    <div className="absolute right-0 top-full mt-2 w-56 card shadow-dropdown animate-fade-in z-50">
      <div className="px-4 py-3 border-b border-bg-border">
        <p className="text-sm font-medium text-text-primary">{ADMIN.name}</p>
        <p className="text-xs text-text-muted">{ADMIN.email}</p>
        <span className="mt-1.5 badge badge-purple text-[10px]">{ADMIN.role}</span>
      </div>
      <div className="py-1">
        {[
          { icon: User, label: 'Profile', path: '/profile' },
          { icon: Settings, label: 'Settings', path: '/settings' },
        ].map(({ icon: Icon, label, path }) => (
          <button
            key={label}
            type="button"
            onClick={() => go(path)}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
      <div className="border-t border-bg-border py-1">
        <button className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-status-danger hover:bg-bg-elevated transition-colors">
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </div>
  )
}

export default function Navbar() {
  const { sidebarCollapsed, toggleSidebar } = useAppStore()
  const { notifications } = useAppStore()
  const unread = notifications.filter((n) => !n.read).length
  const [showNotifs, setShowNotifs] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [search, setSearch] = useState('')
  const notifsRef = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (notifsRef.current && !notifsRef.current.contains(e.target)) setShowNotifs(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="fixed top-0 right-0 left-0 z-20 h-14 bg-bg-surface border-b border-bg-border flex items-center px-4 gap-3"
      style={{ paddingLeft: `calc(${sidebarCollapsed ? '60px' : '220px'} + 1rem)` }}
    >
      {/* Mobile hamburger */}
      <button onClick={toggleSidebar} className="lg:hidden btn-ghost btn-icon text-text-muted">
        <Menu size={18} />
      </button>

      <BreadcrumbNav />

      {/* Search */}
      <div className="flex-1 max-w-xs ml-auto hidden sm:flex items-center relative">
        <Search size={14} className="absolute left-3 text-text-muted pointer-events-none" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search…"
          className="input pl-8 h-8 text-xs bg-bg-base border-bg-border focus:bg-bg-elevated"
        />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        {/* Notifications */}
        <div ref={notifsRef} className="relative">
          <button
            onClick={() => { setShowNotifs((v) => !v); setShowProfile(false) }}
            className="btn-ghost btn-icon relative text-text-secondary"
          >
            <Bell size={17} />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-primary" />
            )}
          </button>
          {showNotifs && <NotificationsDropdown onClose={() => setShowNotifs(false)} />}
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => { setShowProfile((v) => !v); setShowNotifs(false) }}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded hover:bg-bg-elevated transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs font-medium">
              {initials(ADMIN.name)}
            </div>
            <span className="hidden md:block text-xs font-medium text-text-secondary">{ADMIN.name}</span>
            <ChevronDown size={13} className="hidden md:block text-text-muted" />
          </button>
          {showProfile && <ProfileDropdown onClose={() => setShowProfile(false)} />}
        </div>
      </div>
    </header>
  )
}
