import { NavLink, useLocation } from 'react-router-dom'
import { Scale, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { NAV_ITEMS } from '../../constants/nav'
import { useAppStore } from '../../store/appStore'
import { cn } from '../../utils/helpers'

export default function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, toggleCollapse, setSidebarOpen } = useAppStore()
  const location = useLocation()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 h-full flex flex-col bg-bg-surface border-r border-bg-border transition-all duration-200 ease-in-out',
          sidebarCollapsed ? 'w-[60px]' : 'w-[220px]',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center h-14 px-4 border-b border-bg-border flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex-shrink-0 w-7 h-7 rounded bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Scale size={14} className="text-primary" />
            </div>
            {!sidebarCollapsed && (
              <span className="font-semibold text-text-primary text-sm tracking-tight truncate">
                LegalAid
                <span className="text-primary ml-0.5">.</span>
              </span>
            )}
          </div>
          {/* Mobile close */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden btn-ghost btn-icon text-text-muted"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
          <ul className="space-y-0.5 px-2">
            {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
              const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
              return (
                <li key={path}>
                  <NavLink
                    to={path}
                    onClick={() => setSidebarOpen(false)}
                    title={sidebarCollapsed ? label : undefined}
                    className={cn(
                      'flex items-center gap-3 px-2.5 py-2 rounded text-sm font-medium transition-all duration-100',
                      isActive
                        ? 'bg-primary/10 text-primary border border-primary/20'
                        : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                    )}
                  >
                    <Icon size={16} className="flex-shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{label}</span>}
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Collapse toggle — desktop only */}
        <div className="hidden lg:flex border-t border-bg-border p-2">
          <button
            onClick={toggleCollapse}
            className="w-full flex items-center justify-center gap-2 py-1.5 px-2 rounded text-text-muted hover:bg-bg-elevated hover:text-text-primary transition-colors duration-100 text-xs"
          >
            {sidebarCollapsed ? <ChevronRight size={14} /> : (
              <>
                <ChevronLeft size={14} />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  )
}
