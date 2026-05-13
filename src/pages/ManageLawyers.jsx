import { useState, useMemo, useEffect, useCallback } from 'react'
import { FileText, Eye, Loader2, RefreshCw, Check, X } from 'lucide-react'
import { fetchAdminLawyersByStatus, patchLawyerAdminStatus } from '../utils/auth'
import { Modal, StatusBadge, Avatar, Pagination, SearchInput, PageHeader, InfoRow, EmptyState } from '../components/ui'
import { formatDate } from '../utils/helpers'

const PER_PAGE = 6

/** Path segments expected by `GET .../auth/lawyer/admin/{STATUS}` */
const API_STATUS = { pending: 'PENDING', approved: 'APPROVED', rejected: 'REJECTED' }

function normalizeLawyer(raw, tabStatus) {
  /** Server id for approve/reject/etc.; not shown in the UI. */
  const id = raw.id ?? null
  const fullName = raw.fullName || '—'
  const email = raw.email || ''
  const specList = Array.isArray(raw.specializations) ? raw.specializations.filter(Boolean) : []
  const specialization = specList.length ? specList.join(', ') : '—'
  const exp = raw.experience
  const experienceLabel =
    exp === null || exp === undefined || exp === ''
      ? '—'
      : typeof exp === 'number'
        ? `${exp} yr${exp === 1 ? '' : 's'}`
        : String(exp)
  const appliedAt = raw.applied || raw.appliedAt
  const documents = Array.isArray(raw.documents) ? raw.documents : []
  const profilePicUrl = raw.profilePicUrl || raw.profilePicUlr || null
  const rowKey =
    id ||
    `${email}::${appliedAt || JSON.stringify(raw).slice(0, 80)}`
  return {
    id,
    rowKey,
    fullName,
    email,
    specialization,
    experienceLabel,
    appliedAt,
    documents,
    status: tabStatus,
    profilePicUrl,
    isVerified: raw.isVerified,
    verifiedAt: raw.verifiedAt,
    verifiedBy: raw.verifiedBy,
    raw,
  }
}

export default function ManageLawyers() {
  const [lists, setLists] = useState({ pending: [], approved: [], rejected: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('pending')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [lawyerActionLoading, setLawyerActionLoading] = useState(null)
  const [lawyerActionError, setLawyerActionError] = useState(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [pendingRaw, approvedRaw, rejectedRaw] = await Promise.all([
        fetchAdminLawyersByStatus(API_STATUS.pending),
        fetchAdminLawyersByStatus(API_STATUS.approved),
        fetchAdminLawyersByStatus(API_STATUS.rejected),
      ])
      setLists({
        pending: pendingRaw.map((r) => normalizeLawyer(r, 'pending')),
        approved: approvedRaw.map((r) => normalizeLawyer(r, 'approved')),
        rejected: rejectedRaw.map((r) => normalizeLawyer(r, 'rejected')),
      })
    } catch (e) {
      setError(e?.message || 'Failed to load lawyers')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  useEffect(() => {
    setLawyerActionError(null)
  }, [selected?.rowKey])

  const runLawyerStatusPatch = async (apiStatus) => {
    if (!selected?.id) {
      setLawyerActionError('This application has no id; cannot update status.')
      return
    }
    setLawyerActionLoading(apiStatus)
    setLawyerActionError(null)
    try {
      await patchLawyerAdminStatus(selected.id, apiStatus)
      await loadAll()
      setSelected(null)
    } catch (e) {
      setLawyerActionError(e?.message || 'Failed to update status')
    } finally {
      setLawyerActionLoading(null)
    }
  }

  const data = lists[filterStatus] || []

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return data
    return data.filter(
      (l) =>
        l.fullName.toLowerCase().includes(q) ||
        (l.email && l.email.toLowerCase().includes(q)) ||
        l.specialization.toLowerCase().includes(q)
    )
  }, [data, search])

  const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const statuses = ['pending', 'approved', 'rejected']
  const counts = {
    pending: lists.pending.length,
    approved: lists.approved.length,
    rejected: lists.rejected.length,
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Manage Lawyers" description="Review and verify lawyer applications">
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

      {/* Controls */}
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
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setFilterStatus(s)
                  setPage(1)
                }}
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
          {!error && paginated.length === 0 && !loading ? (
            <EmptyState icon={FileText} title="No lawyers in this list" description="There are no applications with this status yet." />
          ) : !error ? (
            <table className="table-base">
              <thead>
                <tr><th>Applicant</th><th>Specialization</th><th>Experience</th><th>Applied</th><th>Documents</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {paginated.map((l) => (
                  <tr key={l.rowKey}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={l.fullName} src={l.profilePicUrl || undefined} size="sm" />
                        <div>
                          <p className="text-text-primary text-xs font-medium">{l.fullName}</p>
                          <p className="text-text-muted text-[11px]">{l.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[200px] truncate" title={l.specialization}>{l.specialization}</td>
                    <td>{l.experienceLabel}</td>
                    <td>{formatDate(l.appliedAt)}</td>
                    <td>
                      <span className="text-xs text-text-muted">
                        {l.documents.length} file{l.documents.length !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td><StatusBadge status={l.status} /></td>
                    <td>
                      <button type="button" onClick={() => setSelected(l)} className="btn-ghost btn-icon btn-sm" title="View details">
                        <Eye size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
        {!error && <Pagination page={page} totalPages={totalPages} onChange={setPage} />}
      </div>

      {/* Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Lawyer Application Details">
        {selected && (
          <div className="p-5 space-y-5">
            <div className="flex items-center gap-4">
              <Avatar name={selected.fullName} src={selected.profilePicUrl || undefined} size="lg" />
              <div>
                <p className="font-semibold text-text-primary">{selected.fullName}</p>
                <p className="text-xs text-text-muted">{selected.email || '—'}</p>
                <StatusBadge status={selected.status} />
              </div>
            </div>

            <div className="bg-bg-elevated rounded-lg px-4 py-1">
              <InfoRow label="Specialization" value={selected.specialization} />
              <InfoRow label="Experience" value={selected.experienceLabel} />
              <InfoRow label="Applied" value={formatDate(selected.appliedAt)} />
              {selected.isVerified != null && (
                <InfoRow label="Verified" value={selected.isVerified ? 'Yes' : 'No'} />
              )}
              {selected.verifiedAt && <InfoRow label="Verified at" value={formatDate(selected.verifiedAt)} />}
              {selected.verifiedBy != null && selected.verifiedBy !== '' && (
                <InfoRow label="Verified by" value={String(selected.verifiedBy)} />
              )}
            </div>

            <div>
              <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2">Submitted Documents</p>
              <div className="space-y-1.5">
                {selected.documents.length === 0 ? (
                  <p className="text-xs text-text-muted">No documents submitted.</p>
                ) : (
                  selected.documents.map((doc, idx) => {
                    const label = doc.title || doc.credentialType || `Document ${idx + 1}`
                    const url = doc.url
                    return (
                      <div
                        key={`${selected.rowKey}-doc-${idx}`}
                        className="flex items-center justify-between gap-2 bg-bg-elevated border border-bg-border rounded px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText size={13} className="text-text-muted flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs text-text-secondary truncate" title={label}>{label}</p>
                            {doc.issuingBody && (
                              <p className="text-[11px] text-text-muted truncate">{doc.issuingBody}</p>
                            )}
                          </div>
                        </div>
                        {url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:text-primary-hover transition-colors flex-shrink-0"
                          >
                            Open
                          </a>
                        ) : (
                          <span className="text-xs text-text-muted flex-shrink-0">—</span>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {selected.status === 'pending' && (
              <div className="border-t border-bg-border pt-4 space-y-3">
                {lawyerActionError && (
                  <p className="text-xs text-status-danger bg-status-dangerBg/30 border border-status-danger/20 rounded px-3 py-2">
                    {lawyerActionError}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!!lawyerActionLoading}
                    onClick={() => runLawyerStatusPatch('APPROVED')}
                    className="btn-primary btn-sm inline-flex items-center gap-1.5"
                  >
                    {lawyerActionLoading === 'APPROVED' ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={!!lawyerActionLoading}
                    onClick={() => runLawyerStatusPatch('REJECTED')}
                    className="btn-danger btn-sm inline-flex items-center gap-1.5"
                  >
                    {lawyerActionLoading === 'REJECTED' ? <Loader2 size={13} className="animate-spin" /> : <X size={13} />}
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
