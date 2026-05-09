import { useState } from 'react'
import { AlertTriangle, CheckCircle, MessageSquare } from 'lucide-react'
import { contracts } from '../data/mockData'
import { Modal, StatusBadge, PageHeader, InfoRow, EmptyState } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/helpers'

export default function Disputes() {
  const [data, setData] = useState(contracts.filter((c) => c.status === 'disputed'))
  const [selected, setSelected] = useState(null)
  const [resolution, setResolution] = useState('')

  const resolve = (id) => {
    setData((prev) => prev.filter((c) => c.id !== id))
    setSelected(null)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Disputes" description={`${data.length} active dispute${data.length !== 1 ? 's' : ''} requiring resolution`} />

      {data.length === 0 ? (
        <div className="card">
          <EmptyState icon={CheckCircle} title="No active disputes" description="All disputes have been resolved." />
        </div>
      ) : (
        <div className="grid gap-3">
          {data.map((c) => (
            <div key={c.id} className="card p-4 border-status-danger/20 bg-status-dangerBg/10">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 w-8 h-8 rounded-lg bg-status-dangerBg flex items-center justify-center flex-shrink-0">
                    <AlertTriangle size={15} className="text-status-danger" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-text-muted">{c.id}</span>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-sm font-medium text-text-primary mt-1">{c.service}</p>
                    <p className="text-xs text-text-muted mt-0.5">{c.client} &rarr; {c.lawyer}</p>
                    {c.notes && (
                      <p className="text-xs text-status-danger mt-2 bg-status-dangerBg px-2 py-1 rounded border border-status-danger/20">
                        "{c.notes}"
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <span className="font-semibold text-text-primary text-sm">{formatCurrency(c.amount)}</span>
                  <button onClick={() => setSelected(c)} className="btn-secondary btn-sm">
                    Resolve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Resolve Dispute" width="max-w-lg">
        {selected && (
          <div className="p-5 space-y-4">
            <div className="bg-bg-elevated rounded-lg px-4 py-1">
              <InfoRow label="Contract" value={selected.id} />
              <InfoRow label="Client" value={selected.client} />
              <InfoRow label="Lawyer" value={selected.lawyer} />
              <InfoRow label="Service" value={selected.service} />
              <InfoRow label="Amount" value={formatCurrency(selected.amount)} />
              <InfoRow label="Dispute Reason" value={selected.notes} />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Resolution Note</p>
              <textarea
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                placeholder="Describe how this dispute was resolved…"
                rows={3}
                className="input text-xs resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => resolve(selected.id)} className="btn-success flex-1">
                <CheckCircle size={14} /> Mark Resolved
              </button>
              <button onClick={() => setSelected(null)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
