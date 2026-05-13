import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn, getStatusBadge, initials } from '../../utils/helpers'

/* ────────────────────────────────── Modal ────────────────────────────────── */
export function Modal({ open, onClose, title, children, width = 'max-w-2xl' }) {
  useEffect(() => {
    const handle = (e) => { if (e.key === 'Escape') onClose() }
    if (open) { document.addEventListener('keydown', handle); document.body.style.overflow = 'hidden' }
    return () => { document.removeEventListener('keydown', handle); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className={cn('relative w-full card shadow-dropdown animate-fade-in max-h-[90vh] flex flex-col', width)}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-bg-border flex-shrink-0">
          <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
          <button onClick={onClose} className="btn-ghost btn-icon text-text-muted">
            <X size={15} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  )
}

/* ───────────────────────────────── StatusBadge ───────────────────────────── */
export function StatusBadge({ status }) {
  const { label, className } = getStatusBadge(status)
  return <span className={className}>{label}</span>
}

/* ────────────────────────────────── Avatar ──────────────────────────────── */
export function Avatar({ name, src, size = 'md' }) {
  const sizes = { sm: 'w-6 h-6 text-[10px]', md: 'w-8 h-8 text-xs', lg: 'w-10 h-10 text-sm' }
  if (src) {
    return (
      <img
        src={src}
        alt={name ? String(name) : ''}
        className={cn('rounded-full object-cover border border-bg-border flex-shrink-0', sizes[size])}
      />
    )
  }
  return (
    <div className={cn('rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center text-primary font-medium flex-shrink-0', sizes[size])}>
      {initials(name || '?')}
    </div>
  )
}

/* ────────────────────────────────── StatCard ────────────────────────────── */
export function StatCard({ label, value, icon: Icon, trend, trendLabel, color = 'primary' }) {
  const colors = {
    primary: 'text-primary bg-primary/10 border-primary/20',
    success: 'text-status-success bg-status-successBg border-status-success/20',
    warning: 'text-status-warning bg-status-warningBg border-status-warning/20',
    danger:  'text-status-danger  bg-status-dangerBg  border-status-danger/20',
    info:    'text-status-info    bg-status-infoBg    border-status-info/20',
  }
  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-text-muted uppercase tracking-wider">{label}</p>
        {Icon && (
          <div className={cn('w-8 h-8 rounded flex items-center justify-center border', colors[color])}>
            <Icon size={15} />
          </div>
        )}
      </div>
      <p className="text-2xl font-semibold text-text-primary tracking-tight">{value}</p>
      {trendLabel && (
        <p className={cn('text-xs', trend >= 0 ? 'text-status-success' : 'text-status-danger')}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% {trendLabel}
        </p>
      )}
    </div>
  )
}

/* ─────────────────────────────── EmptyState ─────────────────────────────── */
export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-lg bg-bg-elevated border border-bg-border flex items-center justify-center mb-4">
          <Icon size={20} className="text-text-muted" />
        </div>
      )}
      <p className="text-sm font-medium text-text-secondary">{title}</p>
      {description && <p className="text-xs text-text-muted mt-1 max-w-xs">{description}</p>}
    </div>
  )
}

/* ────────────────────────────── Pagination ─────────────────────────────── */
export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center gap-1 justify-end px-4 py-3 border-t border-bg-border">
      <button onClick={() => onChange(page - 1)} disabled={page === 1} className="btn-secondary btn-sm disabled:opacity-40">Prev</button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <button key={p} onClick={() => onChange(p)} className={cn('btn-sm btn', p === page ? 'bg-primary text-white' : 'btn-secondary')}>
          {p}
        </button>
      ))}
      <button onClick={() => onChange(page + 1)} disabled={page === totalPages} className="btn-secondary btn-sm disabled:opacity-40">Next</button>
    </div>
  )
}

/* ─────────────────────────────── SearchInput ────────────────────────────── */
import { Search } from 'lucide-react'
export function SearchInput({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="relative">
      <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input pl-8 h-8 text-xs w-56" />
    </div>
  )
}

/* ─────────────────────────────── PageHeader ─────────────────────────────── */
export function PageHeader({ title, description, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-base font-semibold text-text-primary">{title}</h1>
        {description && <p className="text-xs text-text-muted mt-0.5">{description}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}

/* ─────────────────────────────── InfoRow ────────────────────────────────── */
export function InfoRow({ label, value }) {
  return (
    <div className="flex items-start gap-4 py-2.5 border-b border-bg-border/50 last:border-0">
      <span className="text-xs text-text-muted w-36 flex-shrink-0 pt-0.5">{label}</span>
      <span className="text-xs text-text-primary">{value ?? '—'}</span>
    </div>
  )
}
