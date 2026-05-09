import { useState, useMemo } from 'react'
import { Eye, MessageSquare, FileText } from 'lucide-react'
import { contracts as initialContracts } from '../data/mockData'
import { Modal, StatusBadge, Pagination, SearchInput, PageHeader, InfoRow, EmptyState } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/helpers'

const PER_PAGE = 6
const STATUSES = ['all', 'pending', 'active', 'delivered', 'revision_requested', 'completed', 'cancelled', 'disputed']

const TIMELINE = [
  { status: 'pending', label: 'Contract Created' },
  { status: 'active', label: 'Work Started' },
  { status: 'delivered', label: 'Delivered' },
  { status: 'completed', label: 'Completed' },
]

function ContractTimeline({ current }) {
  const ordered = TIMELINE
  const currentIdx = ordered.findIndex((t) => t.status === current)
  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-1">
      {ordered.map((step, i) => (
        <div key={step.status} className="flex items-center min-w-0">
          <div className="flex flex-col items-center">
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${i <= currentIdx ? 'border-primary bg-primary/20 text-primary' : 'border-bg-border bg-bg-elevated text-text-muted'}`}>
              {i + 1}
            </div>
            <p className={`text-[10px] mt-1 whitespace-nowrap ${i <= currentIdx ? 'text-text-secondary' : 'text-text-muted'}`}>{step.label}</p>
          </div>
          {i < ordered.length - 1 && (
            <div className={`h-px w-8 sm:w-12 mx-1 mb-4 flex-shrink-0 ${i < currentIdx ? 'bg-primary/50' : 'bg-bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function Contracts() {
  const [data, setData] = useState(initialContracts)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [adminNote, setAdminNote] = useState('')

  const filtered = useMemo(() => {
    return data.filter((c) => {
      const matchSearch = c.id.toLowerCase().includes(search.toLowerCase()) || c.client.toLowerCase().includes(search.toLowerCase()) || c.lawyer.toLowerCase().includes(search.toLowerCase())
      const matchStatus = filterStatus === 'all' || c.status === filterStatus
      return matchSearch && matchStatus
    })
  }, [data, search, filterStatus])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const saveNote = () => {
    if (!selected || !adminNote.trim()) return
    setData((prev) => prev.map((c) => (c.id === selected.id ? { ...c, notes: adminNote } : c)))
    setSelected((p) => p ? { ...p, notes: adminNote } : p)
    setAdminNote('')
  }

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === 'all' ? data.length : data.filter((c) => c.status === s).length
    return acc
  }, {})

  return (
    <div className="space-y-5">
      <PageHeader title="Contracts" description="Monitor contracts and handle disputes between lawyers and clients" />

      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-4 py-3 border-b border-bg-border">
          <div className="flex gap-1 flex-wrap">
            {['all', 'active', 'disputed', 'pending', 'completed', 'cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => { setFilterStatus(s); setPage(1) }}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors capitalize ${filterStatus === s ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'}`}
              >
                {s} {counts[s] > 0 && <span className="opacity-60 ml-1">{counts[s]}</span>}
              </button>
            ))}
          </div>
          <div className="sm:ml-auto">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search contracts…" />
          </div>
        </div>

        <div className="overflow-x-auto">
          {paginated.length === 0 ? (
            <EmptyState icon={FileText} title="No contracts found" />
          ) : (
            <table className="table-base">
              <thead>
                <tr><th>Contract ID</th><th>Client</th><th>Lawyer</th><th>Service</th><th>Amount</th><th>Start Date</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {paginated.map((c) => (
                  <tr key={c.id} className={c.dispute ? 'bg-status-dangerBg/20' : ''}>
                    <td className="font-mono text-xs text-text-muted">{c.id}</td>
                    <td className="text-text-primary text-xs">{c.client}</td>
                    <td className="text-xs">{c.lawyer}</td>
                    <td className="text-xs max-w-[160px] truncate">{c.service}</td>
                    <td className="font-medium text-text-primary">{formatCurrency(c.amount)}</td>
                    <td className="text-xs">{formatDate(c.startDate)}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      <button onClick={() => { setSelected(c); setAdminNote(c.notes || '') }} className="btn-ghost btn-icon btn-sm">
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
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Contract ${selected?.id}`} width="max-w-xl">
        {selected && (
          <div className="p-5 space-y-5">
            <div className="flex items-center gap-3">
              <StatusBadge status={selected.status} />
              {selected.dispute && <span className="badge badge-danger">⚠ Dispute Active</span>}
            </div>

            {/* Timeline */}
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-3">Progress</p>
              <ContractTimeline current={selected.status} />
            </div>

            <div className="bg-bg-elevated rounded-lg px-4 py-1">
              <InfoRow label="Client" value={selected.client} />
              <InfoRow label="Lawyer" value={selected.lawyer} />
              <InfoRow label="Service" value={selected.service} />
              <InfoRow label="Amount" value={formatCurrency(selected.amount)} />
              <InfoRow label="Start Date" value={formatDate(selected.startDate)} />
              <InfoRow label="End Date" value={formatDate(selected.endDate)} />
            </div>

            {/* Admin notes */}
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Admin Notes</p>
              {selected.notes && (
                <div className="p-3 bg-bg-elevated border border-bg-border rounded mb-2 text-xs text-text-secondary">
                  <MessageSquare size={11} className="inline mr-1.5 text-text-muted" />
                  {selected.notes}
                </div>
              )}
              <div className="flex gap-2">
                <input value={adminNote} onChange={(e) => setAdminNote(e.target.value)} placeholder="Add admin note…" className="input text-xs h-8 flex-1" />
                <button onClick={saveNote} className="btn-secondary btn-sm whitespace-nowrap">Save Note</button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
