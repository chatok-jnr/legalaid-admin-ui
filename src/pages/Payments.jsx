import { useState, useMemo } from 'react'
import { Eye, CheckCircle, XCircle, AlertCircle, RotateCcw, CreditCard } from 'lucide-react'
import { payments as initialPayments } from '../data/mockData'
import { Modal, StatusBadge, Pagination, SearchInput, PageHeader, InfoRow, EmptyState } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/helpers'

const PER_PAGE = 6

const statusActions = {
  pending_verification: [
    { label: 'Mark as Paid', action: 'paid', icon: CheckCircle, cls: 'btn-success' },
    { label: 'Wrong Credentials', action: 'wrong_credentials', icon: AlertCircle, cls: 'btn-secondary' },
    { label: 'Reject', action: 'rejected', icon: XCircle, cls: 'btn-danger' },
  ],
  wrong_credentials: [
    { label: 'Mark as Paid', action: 'paid', icon: CheckCircle, cls: 'btn-success' },
    { label: 'Reject', action: 'rejected', icon: XCircle, cls: 'btn-danger' },
  ],
  paid: [
    { label: 'Refund', action: 'refunded', icon: RotateCcw, cls: 'btn-secondary' },
  ],
}

export default function Payments() {
  const [data, setData] = useState(initialPayments)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    return data.filter((p) => {
      const matchSearch = p.id.toLowerCase().includes(search.toLowerCase()) || p.client.toLowerCase().includes(search.toLowerCase())
      const matchStatus = filterStatus === 'all' || p.status === filterStatus
      return matchSearch && matchStatus
    })
  }, [data, search, filterStatus])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const updateStatus = (id, status) => {
    setData((prev) => prev.map((p) => (p.id === id ? { ...p, status, verifiedAt: status === 'paid' ? new Date().toISOString().split('T')[0] : p.verifiedAt } : p)))
    setSelected((p) => (p?.id === id ? { ...p, status } : p))
  }

  const statuses = ['all', 'pending_verification', 'paid', 'wrong_credentials', 'rejected', 'refunded']
  const counts = statuses.reduce((acc, s) => {
    acc[s] = s === 'all' ? data.length : data.filter((p) => p.status === s).length
    return acc
  }, {})

  const statusLabels = {
    all: 'All', pending_verification: 'Pending', paid: 'Paid', wrong_credentials: 'Wrong Creds', rejected: 'Rejected', refunded: 'Refunded',
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Payments" description="Verify payment submissions and manage transaction statuses" />

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Paid', value: formatCurrency(data.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0)), color: 'text-status-success' },
          { label: 'Pending', value: data.filter(p => p.status === 'pending_verification').length, color: 'text-status-warning' },
          { label: 'Rejected', value: data.filter(p => p.status === 'rejected').length, color: 'text-status-danger' },
          { label: 'Refunded', value: formatCurrency(data.filter(p => p.status === 'refunded').reduce((s, p) => s + p.amount, 0)), color: 'text-status-purple' },
        ].map((s) => (
          <div key={s.label} className="card px-4 py-3">
            <p className="text-xs text-text-muted">{s.label}</p>
            <p className={`text-xl font-semibold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-4 py-3 border-b border-bg-border">
          <div className="flex gap-1 flex-wrap">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => { setFilterStatus(s); setPage(1) }}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${filterStatus === s ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'}`}
              >
                {statusLabels[s]} {counts[s] > 0 && <span className="opacity-60 ml-1">{counts[s]}</span>}
              </button>
            ))}
          </div>
          <div className="sm:ml-auto">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search payments…" />
          </div>
        </div>

        <div className="overflow-x-auto">
          {paginated.length === 0 ? (
            <EmptyState icon={CreditCard} title="No payments found" />
          ) : (
            <table className="table-base">
              <thead>
                <tr><th>Payment ID</th><th>Client</th><th>Contract</th><th>Amount</th><th>Method</th><th>Submitted</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {paginated.map((p) => (
                  <tr key={p.id}>
                    <td className="font-mono text-xs text-text-muted">{p.id}</td>
                    <td className="text-text-primary text-xs">{p.client}</td>
                    <td className="font-mono text-xs text-text-muted">{p.contract}</td>
                    <td className="font-semibold text-text-primary">{formatCurrency(p.amount)}</td>
                    <td className="text-xs">{p.method}</td>
                    <td className="text-xs">{formatDate(p.submittedAt)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <button onClick={() => setSelected(p)} className="btn-ghost btn-icon btn-sm">
                        <Eye size={13} />
                      </button>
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
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Payment ${selected?.id}`} width="max-w-lg">
        {selected && (
          <div className="p-5 space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-2xl font-semibold text-text-primary">{formatCurrency(selected.amount)}</p>
              <StatusBadge status={selected.status} />
            </div>

            <div className="bg-bg-elevated rounded-lg px-4 py-1">
              <InfoRow label="Client" value={selected.client} />
              <InfoRow label="Contract" value={selected.contract} />
              <InfoRow label="Payment Method" value={selected.method} />
              <InfoRow label="Transaction ID" value={selected.transactionId} />
              <InfoRow label="Submitted" value={formatDate(selected.submittedAt)} />
              <InfoRow label="Verified" value={formatDate(selected.verifiedAt)} />
            </div>

            {/* Proof file */}
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Payment Proof</p>
              <div className="flex items-center justify-between bg-bg-elevated border border-bg-border rounded px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <CreditCard size={13} className="text-text-muted" />
                  <span className="text-xs text-text-secondary">{selected.proofFile}</span>
                </div>
                <button className="text-xs text-primary hover:text-primary-hover transition-colors">Preview</button>
              </div>
            </div>

            {/* Actions */}
            {statusActions[selected.status] && (
              <div>
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Actions</p>
                <div className="flex flex-col gap-2">
                  {statusActions[selected.status].map(({ label, action, icon: Icon, cls }) => (
                    <button key={action} onClick={() => updateStatus(selected.id, action)} className={`${cls} justify-center`}>
                      <Icon size={14} /> {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
