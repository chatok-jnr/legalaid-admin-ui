import { useState, useMemo } from 'react'
import { CheckCircle, XCircle, Trash2, FileText, Eye } from 'lucide-react'
import { lawyers as initialLawyers } from '../data/mockData'
import { Modal, StatusBadge, Avatar, Pagination, SearchInput, PageHeader, InfoRow, EmptyState } from '../components/ui'
import { formatDate } from '../utils/helpers'

const PER_PAGE = 6

export default function ManageLawyers() {
  const [data, setData] = useState(initialLawyers)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    return data.filter((l) => {
      const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) || l.email.toLowerCase().includes(search.toLowerCase())
      const matchStatus = filterStatus === 'all' || l.status === filterStatus
      return matchSearch && matchStatus
    })
  }, [data, search, filterStatus])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const updateStatus = (id, status) => {
    setData((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
    setSelected((prev) => (prev?.id === id ? { ...prev, status } : prev))
  }
  const remove = (id) => {
    setData((prev) => prev.filter((l) => l.id !== id))
    setSelected(null)
  }

  const statuses = ['all', 'pending', 'approved', 'rejected']
  const counts = { all: data.length, pending: data.filter(l => l.status === 'pending').length, approved: data.filter(l => l.status === 'approved').length, rejected: data.filter(l => l.status === 'rejected').length }

  return (
    <div className="space-y-5">
      <PageHeader title="Manage Lawyers" description="Review and verify lawyer applications" />

      {/* Controls */}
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
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search lawyers…" />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {paginated.length === 0 ? (
            <EmptyState icon={FileText} title="No lawyers found" description="Try adjusting your search or filter." />
          ) : (
            <table className="table-base">
              <thead>
                <tr><th>Applicant</th><th>Specialization</th><th>Experience</th><th>Applied</th><th>Documents</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paginated.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={l.name} size="sm" />
                        <div>
                          <p className="text-text-primary text-xs font-medium">{l.name}</p>
                          <p className="text-text-muted text-[11px]">{l.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{l.specialization}</td>
                    <td>{l.experience}</td>
                    <td>{formatDate(l.appliedAt)}</td>
                    <td>
                      <span className="text-xs text-text-muted">{l.documents.length} file{l.documents.length !== 1 ? 's' : ''}</span>
                    </td>
                    <td><StatusBadge status={l.status} /></td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setSelected(l)} className="btn-ghost btn-icon btn-sm" title="View details">
                          <Eye size={13} />
                        </button>
                        {l.status === 'pending' && (
                          <>
                            <button onClick={() => updateStatus(l.id, 'approved')} className="btn-ghost btn-icon btn-sm text-status-success hover:bg-status-successBg" title="Approve">
                              <CheckCircle size={13} />
                            </button>
                            <button onClick={() => updateStatus(l.id, 'rejected')} className="btn-ghost btn-icon btn-sm text-status-danger hover:bg-status-dangerBg" title="Reject">
                              <XCircle size={13} />
                            </button>
                          </>
                        )}
                        {l.status === 'approved' && (
                          <button onClick={() => remove(l.id)} className="btn-ghost btn-icon btn-sm text-status-danger hover:bg-status-dangerBg" title="Remove lawyer role">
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
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Lawyer Application Details">
        {selected && (
          <div className="p-5 space-y-5">
            {/* Profile */}
            <div className="flex items-center gap-4">
              <Avatar name={selected.name} size="lg" />
              <div>
                <p className="font-semibold text-text-primary">{selected.name}</p>
                <p className="text-xs text-text-muted">{selected.email}</p>
                <StatusBadge status={selected.status} />
              </div>
            </div>

            {/* Info */}
            <div className="bg-bg-elevated rounded-lg px-4 py-1">
              <InfoRow label="Specialization" value={selected.specialization} />
              <InfoRow label="Experience" value={selected.experience} />
              <InfoRow label="Applied" value={formatDate(selected.appliedAt)} />
            </div>

            {/* Documents */}
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Submitted Documents</p>
              <div className="space-y-1.5">
                {selected.documents.map((doc) => (
                  <div key={doc} className="flex items-center justify-between bg-bg-elevated border border-bg-border rounded px-3 py-2">
                    <div className="flex items-center gap-2">
                      <FileText size={13} className="text-text-muted" />
                      <span className="text-xs text-text-secondary">{doc}</span>
                    </div>
                    <button className="text-xs text-primary hover:text-primary-hover transition-colors">Preview</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            {selected.status === 'pending' && (
              <div className="flex gap-2 pt-2">
                <button onClick={() => updateStatus(selected.id, 'approved')} className="btn-success flex-1">
                  <CheckCircle size={14} /> Approve Application
                </button>
                <button onClick={() => updateStatus(selected.id, 'rejected')} className="btn-danger flex-1">
                  <XCircle size={14} /> Reject Application
                </button>
              </div>
            )}
            {selected.status === 'approved' && (
              <button onClick={() => remove(selected.id)} className="btn-danger w-full">
                <Trash2 size={14} /> Remove Lawyer Role
              </button>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
