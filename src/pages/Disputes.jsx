import { useState, useMemo, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Eye, FileText, Loader2, RefreshCw, UserCheck } from 'lucide-react'
import { assignDisputeToSelf, fetchDisputesByStatus } from '../utils/auth'
import { StatusBadge, Pagination, SearchInput, PageHeader, EmptyState } from '../components/ui'
import { formatCurrency } from '../utils/helpers'

const PER_PAGE = 8

const TABS = [
  { key: 'open', label: 'Open', apiStatus: 'OPEN' },
  { key: 'under_review', label: 'Under Review', apiStatus: 'UNDER_REVIEW' },
  { key: 'resolved', label: 'Resolved', apiStatus: 'RESOLVED' },
  { key: 'closed', label: 'Closed', apiStatus: 'CLOSED' },
]

function normalizeDispute(raw, tabKey) {
  const contractId = raw.contractId ?? null
  const disputeId = raw.disputeId ?? null
  const disputeStatus = String(raw.disputeStatus || '').toLowerCase()
  const gigTitle = raw.gigTitle || '—'
  const openedBy = raw.openedBy || '—'
  const price = raw.price
  const rowKey =
    contractId ||
    disputeId ||
    `${gigTitle}::${openedBy}::${price ?? ''}::${JSON.stringify(raw).slice(0, 60)}`
  return {
    contractId,
    disputeId,
    disputeStatus: disputeStatus || tabKey,
    gigTitle,
    openedBy,
    price,
    rowKey,
    raw,
  }
}

export default function Disputes() {
  const navigate = useNavigate()
  const [lists, setLists] = useState({ open: [], under_review: [], resolved: [], closed: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('open')
  const [page, setPage] = useState(1)
  const [assignLoadingId, setAssignLoadingId] = useState(null)
  const [assignError, setAssignError] = useState(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const results = await Promise.all(
        TABS.map((tab) => fetchDisputesByStatus(tab.apiStatus))
      )
      setLists(
        TABS.reduce((acc, tab, i) => {
          acc[tab.key] = results[i].map((r) => normalizeDispute(r, tab.key))
          return acc
        }, {})
      )
    } catch (e) {
      setError(e?.message || 'Failed to load disputes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  useEffect(() => {
    setAssignError(null)
  }, [filterStatus])

  const handleAssignToSelf = async (dispute) => {
    if (!dispute?.disputeId) {
      setAssignError('This dispute has no id; cannot assign.')
      return
    }
    setAssignLoadingId(dispute.disputeId)
    setAssignError(null)
    try {
      await assignDisputeToSelf(dispute.disputeId)
      await loadAll()
    } catch (e) {
      setAssignError(e?.message || 'Failed to assign dispute')
    } finally {
      setAssignLoadingId(null)
    }
  }

  const data = lists[filterStatus] || []
  const isOpenTab = filterStatus === 'open'
  const activeTab = TABS.find((t) => t.key === filterStatus) || TABS[0]

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return data
    return data.filter(
      (d) =>
        d.gigTitle.toLowerCase().includes(q) ||
        d.openedBy.toLowerCase().includes(q)
    )
  }, [data, search])

  const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const counts = TABS.reduce((acc, tab) => {
    acc[tab.key] = lists[tab.key]?.length ?? 0
    return acc
  }, {})

  const totalDisputes = Object.values(counts).reduce((sum, n) => sum + n, 0)

  const openDetails = (dispute) => {
    if (!dispute?.contractId) return
    navigate(`/disputes/${encodeURIComponent(dispute.contractId)}`)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Disputes"
        description={`${totalDisputes} dispute${totalDisputes !== 1 ? 's' : ''} across all statuses`}
      >
        <button
          type="button"
          onClick={() => loadAll()}
          disabled={loading}
          className="btn-secondary btn-sm inline-flex items-center gap-1.5"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </PageHeader>

      <div className="card relative">
        {loading && (
          <div className="absolute inset-0 z-10 bg-bg-base/60 flex items-center justify-center rounded-lg">
            <Loader2 size={22} className="animate-spin text-primary" />
          </div>
        )}

        {error && !loading && (
          <div className="px-4 py-3 border-b border-bg-border bg-status-dangerBg/30 text-xs text-status-danger flex items-center justify-between gap-2">
            <span>{error}</span>
            <button type="button" onClick={() => loadAll()} className="btn-secondary btn-sm shrink-0">
              Retry
            </button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-4 py-3 border-b border-bg-border">
          <div className="flex gap-1 flex-wrap">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setFilterStatus(tab.key)
                  setPage(1)
                }}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${filterStatus === tab.key ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'}`}
              >
                {tab.label} <span className="opacity-60 ml-1">{counts[tab.key]}</span>
              </button>
            ))}
          </div>
          <div className="sm:ml-auto">
            <SearchInput
              value={search}
              onChange={(v) => {
                setSearch(v)
                setPage(1)
              }}
              placeholder="Search disputes…"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {!error && paginated.length === 0 && !loading ? (
            <EmptyState
              icon={filterStatus === 'open' ? AlertTriangle : FileText}
              title={`No ${activeTab.label.toLowerCase()} disputes`}
              description={`There are no disputes with status "${activeTab.label}" right now.`}
            />
          ) : !error ? (
            <table className="table-base">
              <thead>
                  <tr className="text-xs text-text-muted uppercase tracking-wide">
                    <th className="px-3 py-2 text-left">Gig</th>
                    <th className="px-3 py-2">Opened by</th>
                    <th className="px-3 py-2">Amount</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">{isOpenTab ? 'Actions' : ''}</th>
                  </tr>
                </thead>
              <tbody>
                  {paginated.map((d) => (
                    <tr
                      key={d.rowKey}
                      className="cursor-pointer hover:bg-bg-elevated/60 transition-colors"
                      onClick={() => openDetails(d)}
                    >
                      <td className="px-3 py-2 max-w-[320px]">
                        <button
                          type="button"
                          className="text-left text-text-primary text-sm font-medium hover:text-primary transition-colors"
                          onClick={(e) => { e.stopPropagation(); openDetails(d) }}
                          disabled={!d.contractId}
                        >
                          {d.gigTitle}
                        </button>
                      </td>
                      <td className="px-3 py-2 text-sm text-text-secondary">{d.openedBy}</td>
                      <td className="px-3 py-2 text-sm font-medium text-text-primary">
                        {d.price != null && d.price !== '' ? formatCurrency(d.price) : '—'}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={d.disputeStatus} />
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-end gap-2">
                          {isOpenTab && (
                            <button
                              type="button"
                              disabled={!!assignLoadingId}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleAssignToSelf(d)
                              }}
                              className="btn btn-sm btn-primary inline-flex items-center gap-2"
                              title="Assign yourself to review this dispute"
                            >
                              {assignLoadingId === d.disputeId ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <UserCheck size={14} />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              openDetails(d)
                            }}
                            className="btn btn-sm btn-ghost btn-icon"
                            title="View details"
                            disabled={!d.contractId}
                          >
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : null}
        </div>
        {!error && <Pagination page={page} totalPages={totalPages} onChange={setPage} />}
      </div>

    </div>
  )
}
