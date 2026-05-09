import { useState, useMemo } from 'react'
import { Flag, Trash2, Eye, Star, Briefcase } from 'lucide-react'
import { services as initialServices } from '../data/mockData'
import { Modal, StatusBadge, Pagination, SearchInput, PageHeader, InfoRow, EmptyState } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/helpers'

const PER_PAGE = 6

export default function PublicServices() {
  const [data, setData] = useState(initialServices)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    return data.filter((s) => {
      const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) || s.lawyer.toLowerCase().includes(search.toLowerCase())
      const matchStatus = filterStatus === 'all' || s.status === filterStatus
      return matchSearch && matchStatus
    })
  }, [data, search, filterStatus])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const flagService = (id) => {
    setData((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'flagged', flagged: true } : s)))
    setSelected((p) => (p?.id === id ? { ...p, status: 'flagged', flagged: true } : p))
  }
  const removeService = (id) => {
    setData((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'removed' } : s)))
    setSelected((p) => (p?.id === id ? { ...p, status: 'removed' } : p))
  }

  const statuses = ['all', 'active', 'flagged', 'removed']
  const counts = { all: data.length, active: data.filter(s => s.status === 'active').length, flagged: data.filter(s => s.status === 'flagged').length, removed: data.filter(s => s.status === 'removed').length }

  return (
    <div className="space-y-5">
      <PageHeader title="Public Services" description="Monitor and moderate lawyer-published services" />

      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-4 py-3 border-b border-bg-border">
          <div className="flex gap-1 flex-wrap">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => { setFilterStatus(s); setPage(1) }}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors capitalize ${filterStatus === s ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'}`}
              >
                {s} <span className="opacity-60 ml-1">{counts[s]}</span>
              </button>
            ))}
          </div>
          <div className="sm:ml-auto">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search services…" />
          </div>
        </div>

        <div className="overflow-x-auto">
          {paginated.length === 0 ? (
            <EmptyState icon={Briefcase} title="No services found" description="Try adjusting your filters." />
          ) : (
            <table className="table-base">
              <thead>
                <tr><th>Service</th><th>Lawyer</th><th>Category</th><th>Price</th><th>Rating</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paginated.map((s) => (
                  <tr key={s.id}>
                    <td className="max-w-[200px]">
                      <p className="text-text-primary text-xs font-medium truncate">{s.title}</p>
                      <p className="text-text-muted text-[11px]">{formatDate(s.createdAt)}</p>
                    </td>
                    <td className="text-xs">{s.lawyer}</td>
                    <td>
                      <span className="badge badge-muted">{s.category}</span>
                    </td>
                    <td className="font-medium text-text-primary">{formatCurrency(s.price)}</td>
                    <td>
                      <div className="flex items-center gap-1 text-xs">
                        <Star size={11} className="text-status-warning fill-status-warning" />
                        <span className="text-text-secondary">{s.rating}</span>
                        <span className="text-text-muted">({s.reviews})</span>
                      </div>
                    </td>
                    <td><StatusBadge status={s.status} /></td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setSelected(s)} className="btn-ghost btn-icon btn-sm" title="View">
                          <Eye size={13} />
                        </button>
                        {s.status === 'active' && (
                          <button onClick={() => flagService(s.id)} className="btn-ghost btn-icon btn-sm text-status-warning hover:bg-status-warningBg" title="Flag">
                            <Flag size={13} />
                          </button>
                        )}
                        {s.status !== 'removed' && (
                          <button onClick={() => removeService(s.id)} className="btn-ghost btn-icon btn-sm text-status-danger hover:bg-status-dangerBg" title="Remove">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      {/* Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Service Details">
        {selected && (
          <div className="p-5 space-y-5">
            <div>
              <p className="font-semibold text-text-primary text-base">{selected.title}</p>
              <div className="flex items-center gap-3 mt-2">
                <StatusBadge status={selected.status} />
                <span className="badge badge-muted">{selected.category}</span>
              </div>
            </div>

            <div className="bg-bg-elevated rounded-lg px-4 py-1">
              <InfoRow label="Lawyer" value={selected.lawyer} />
              <InfoRow label="Price" value={formatCurrency(selected.price)} />
              <InfoRow label="Published" value={formatDate(selected.createdAt)} />
              <InfoRow label="Reviews" value={`${selected.reviews} reviews`} />
              <InfoRow label="Rating" value={`${selected.rating} / 5.0`} />
            </div>

            {selected.flagged && (
              <div className="flex items-start gap-2 p-3 bg-status-warningBg border border-status-warning/20 rounded-lg">
                <Flag size={13} className="text-status-warning mt-0.5 flex-shrink-0" />
                <p className="text-xs text-status-warning">This service has been flagged for review due to suspicious activity or content.</p>
              </div>
            )}

            <div className="flex gap-2">
              {selected.status === 'active' && (
                <button onClick={() => flagService(selected.id)} className="btn-secondary flex-1">
                  <Flag size={13} /> Flag Service
                </button>
              )}
              {selected.status !== 'removed' && (
                <button onClick={() => removeService(selected.id)} className="btn-danger flex-1">
                  <Trash2 size={13} /> Remove Service
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
