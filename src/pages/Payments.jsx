import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, CreditCard, Loader2, RefreshCcw, Check, X } from 'lucide-react'
import { fetchAdminBkashPaymentById, fetchAdminBkashPaymentsByStatus, patchAdminBkashPaymentStatus } from '../utils/auth'
import { Modal, StatusBadge, Pagination, SearchInput, PageHeader, InfoRow, EmptyState } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/helpers'

const PER_PAGE = 6

const API_STATUS = {
  pending: 'PENDING',
  verified: 'VERIFIED',
  rejected: 'REJECTED',
}

function normalizePayment(raw, status) {
  const submittedAt = raw?.submitted || raw?.submittedAt || null
  const id = raw?.id || `${status}-${submittedAt || Number(raw?.amount ?? 0)}`

  return {
    id,
    amount: Number(raw?.amount ?? 0),
    method: raw?.method || '—',
    submittedAt,
    status: String(raw?.status || status || 'pending').toLowerCase(),
    rowKey: `${id}:${submittedAt || ''}`,
    raw,
  }
}

function normalizePaymentDetails(raw, fallback) {
  if (!raw) return fallback

  return {
    id: raw?.id || fallback?.id || '',
    amount: Number(raw?.amount ?? fallback?.amount ?? 0),
    status: String(raw?.status || fallback?.status || 'pending').toLowerCase(),
    createdAt: raw?.createdAt || null,
    updatedAt: raw?.updatedAt || null,
    verifiedAt: raw?.verifiedAt || null,
    verifiedBy: raw?.verifiedBy || null,
    rejectionReason: raw?.rejectionReason || null,
    transactionId: raw?.transactionId || null,
    receiverNumber: raw?.receiverNumber || null,
    senderNumber: raw?.senderNumber || null,
    lawyerPayoutAmount: raw?.lawyerPayoutAmount ?? null,
    platformFeeAmount: raw?.platformFeeAmount ?? null,
    raw,
  }
}

export default function Payments() {
  const [lists, setLists] = useState({ pending: [], verified: [], rejected: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('pending')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [selectedDetails, setSelectedDetails] = useState(null)
  const [selectedLoading, setSelectedLoading] = useState(false)
  const [selectedError, setSelectedError] = useState(null)
  const [paymentActionLoading, setPaymentActionLoading] = useState(null)
  const [paymentActionError, setPaymentActionError] = useState(null)
  const [paymentActionMode, setPaymentActionMode] = useState(null)
  const [paymentConfirmText, setPaymentConfirmText] = useState('')
  const [paymentRejectionReason, setPaymentRejectionReason] = useState('')

  const loadPayments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [pendingRaw, verifiedRaw, rejectedRaw] = await Promise.all([
        fetchAdminBkashPaymentsByStatus(API_STATUS.pending, 0),
        fetchAdminBkashPaymentsByStatus(API_STATUS.verified, 0),
        fetchAdminBkashPaymentsByStatus(API_STATUS.rejected, 0),
      ])

      setLists({
        pending: pendingRaw.map((payment) => normalizePayment(payment, 'pending')),
        verified: verifiedRaw.map((payment) => normalizePayment(payment, 'verified')),
        rejected: rejectedRaw.map((payment) => normalizePayment(payment, 'rejected')),
      })
    } catch (e) {
      setError(e?.message || 'Failed to load payments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPayments()
  }, [loadPayments])

  useEffect(() => {
    setPage(1)
  }, [filterStatus])

  const data = lists[filterStatus] || []

  const filtered = useMemo(() => {
    const query = search.toLowerCase().trim()
    if (!query) return data

    return data.filter((payment) => {
      const matchId = payment.id.toLowerCase().includes(query)
      const matchMethod = String(payment.method || '').toLowerCase().includes(query)
      const matchAmount = formatCurrency(payment.amount).toLowerCase().includes(query)
      return matchId || matchMethod || matchAmount
    })
  }, [data, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const statuses = ['pending', 'verified', 'rejected']
  const counts = {
    pending: lists.pending.length,
    verified: lists.verified.length,
    rejected: lists.rejected.length,
  }

  const summary = [
    { label: 'Total Amount', value: formatCurrency([...lists.pending, ...lists.verified, ...lists.rejected].reduce((sum, payment) => sum + payment.amount, 0)), color: 'text-primary' },
    { label: 'Pending', value: lists.pending.length, color: 'text-status-warning' },
    { label: 'Verified', value: lists.verified.length, color: 'text-status-success' },
    { label: 'Rejected', value: lists.rejected.length, color: 'text-status-danger' },
  ]

  const statusLabels = {
    pending: 'Pending',
    verified: 'Verified',
    rejected: 'Rejected',
  }

  const openDetails = useCallback(async (payment) => {
    setSelected(payment)
    setSelectedDetails(payment)
    setSelectedError(null)
    setPaymentActionError(null)
    setPaymentActionLoading(null)
    setPaymentActionMode(null)
    setPaymentConfirmText('')
    setPaymentRejectionReason('')
    setSelectedLoading(true)

    try {
      const detail = await fetchAdminBkashPaymentById(payment.id)
      setSelectedDetails(normalizePaymentDetails(detail, payment))
    } catch (e) {
      setSelectedError(e?.message || 'Failed to load payment details')
    } finally {
      setSelectedLoading(false)
    }
  }, [])

  const closeDetails = useCallback(() => {
    setSelected(null)
    setSelectedDetails(null)
    setSelectedLoading(false)
    setSelectedError(null)
    setPaymentActionLoading(null)
    setPaymentActionError(null)
    setPaymentActionMode(null)
    setPaymentConfirmText('')
    setPaymentRejectionReason('')
  }, [])

  const detailPayment = selectedDetails || selected

  const runPaymentStatusPatch = useCallback(async (nextStatus) => {
    setPaymentActionMode(nextStatus)

    if (!detailPayment?.id) {
      setPaymentActionError('This payment has no id; cannot update status.')
      return
    }

    if (String(paymentConfirmText).trim() !== 'CONFIRM') {
      setPaymentActionError('Type CONFIRM before submitting this action.')
      return
    }

    if (nextStatus === 'REJECTED' && !String(paymentRejectionReason).trim()) {
      setPaymentActionError('Rejection reason is required.')
      return
    }

    setPaymentActionLoading(nextStatus)
    setPaymentActionError(null)

    try {
      await patchAdminBkashPaymentStatus(
        detailPayment.id,
        nextStatus,
        nextStatus === 'REJECTED' ? paymentRejectionReason : undefined
      )
      await loadPayments()
      closeDetails()
    } catch (e) {
      setPaymentActionError(e?.message || 'Failed to update payment status')
    } finally {
      setPaymentActionLoading(null)
    }
  }, [closeDetails, detailPayment?.id, loadPayments, paymentConfirmText, paymentRejectionReason])

  return (
    <div className="space-y-5">
      <PageHeader title="Payments" description="Review bkash payment submissions by status">
        <button type="button" onClick={loadPayments} disabled={loading} className="btn-secondary btn-sm inline-flex items-center gap-1.5">
          <RefreshCcw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </PageHeader>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summary.map((s) => (
          <div key={s.label} className="card px-4 py-3">
            <p className="text-xs text-text-muted">{s.label}</p>
            <p className={`text-xl font-semibold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card relative">
        {loading && (
          <div className="absolute inset-0 z-10 bg-bg-base/60 flex items-center justify-center rounded-lg pointer-events-none">
            <Loader2 size={22} className="animate-spin text-primary" />
          </div>
        )}

        {error && !loading && (
          <div className="px-4 py-3 border-b border-bg-border bg-status-dangerBg/30 text-xs text-status-danger flex items-center justify-between gap-2">
            <span>{error}</span>
            <button type="button" onClick={loadPayments} className="btn-secondary btn-sm shrink-0">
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
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${filterStatus === s ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'}`}
              >
                {statusLabels[s]} {counts[s] > 0 && <span className="opacity-60 ml-1">{counts[s]}</span>}
              </button>
            ))}
          </div>
          <div className="sm:ml-auto">
            <SearchInput value={search} onChange={setSearch} placeholder="Search payment ID, method, amount…" />
          </div>
        </div>

        <div className="overflow-x-auto">
          {paginated.length === 0 ? (
            <EmptyState icon={CreditCard} title="No payments found" description={loading ? 'Loading payments…' : 'No payments match the selected status.'} />
          ) : (
            <table className="table-base">
              <thead>
                <tr><th>Payment ID</th><th>Amount</th><th>Method</th><th>Submitted</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {paginated.map((p) => (
                  <tr key={p.rowKey}>
                    <td className="font-mono text-xs text-text-muted">{p.id}</td>
                    <td className="font-semibold text-text-primary">{formatCurrency(p.amount)}</td>
                    <td className="text-xs">{p.method}</td>
                    <td className="text-xs">{formatDate(p.submittedAt)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <button onClick={() => openDetails(p)} className="btn-ghost btn-icon btn-sm">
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
      <Modal open={!!selected} onClose={closeDetails} title={`Payment ${detailPayment?.id || ''}`} width="max-w-xl">
        {detailPayment && (
          <div className="p-5 space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-2xl font-semibold text-text-primary">{formatCurrency(detailPayment.amount)}</p>
              <StatusBadge status={detailPayment.status} />
            </div>

            <div className="bg-bg-elevated rounded-lg px-4 py-1">
              <InfoRow label="Payment ID" value={detailPayment.id} />
              <InfoRow label="Transaction ID" value={detailPayment.transactionId || '—'} />
              <InfoRow label="Sender Number" value={detailPayment.senderNumber || '—'} />
              <InfoRow label="Receiver Number" value={detailPayment.receiverNumber || '—'} />
              <InfoRow label="Created At" value={formatDate(detailPayment.createdAt)} />
              <InfoRow label="Updated At" value={formatDate(detailPayment.updatedAt)} />
              <InfoRow label="Verified At" value={formatDate(detailPayment.verifiedAt)} />
              <InfoRow label="Verified By" value={detailPayment.verifiedBy || '—'} />
              <InfoRow label="Lawyer Payout" value={detailPayment.lawyerPayoutAmount != null ? formatCurrency(detailPayment.lawyerPayoutAmount) : '—'} />
              <InfoRow label="Platform Fee" value={detailPayment.platformFeeAmount != null ? formatCurrency(detailPayment.platformFeeAmount) : '—'} />
              <InfoRow label="Rejected Reason" value={detailPayment.rejectionReason || '—'} />
            </div>

            {selectedLoading && (
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <Loader2 size={13} className="animate-spin" />
                Loading payment details…
              </div>
            )}

            {selectedError && !selectedLoading && (
              <div className="text-xs text-status-danger bg-status-dangerBg/20 border border-status-dangerBg rounded-lg px-4 py-3">
                {selectedError}
              </div>
            )}

            {detailPayment?.status === 'pending' && (
              <div className="border-t border-bg-border pt-4 space-y-3">
                {paymentActionError && (
                  <p className="text-xs text-status-danger bg-status-dangerBg/30 border border-status-danger/20 rounded px-3 py-2">
                    {paymentActionError}
                  </p>
                )}

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-text-muted uppercase tracking-wider">Type CONFIRM</label>
                  <input
                    value={paymentConfirmText}
                    onChange={(e) => setPaymentConfirmText(e.target.value)}
                    className="input h-9 text-xs w-full"
                    placeholder="CONFIRM"
                    autoComplete="off"
                  />
                </div>

                {paymentActionMode === 'REJECTED' && (
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-text-muted uppercase tracking-wider">Rejection Reason</label>
                    <textarea
                      value={paymentRejectionReason}
                      onChange={(e) => setPaymentRejectionReason(e.target.value)}
                      className="input min-h-24 text-xs w-full py-2"
                      placeholder="Required only when rejecting"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!!paymentActionLoading}
                    onClick={() => runPaymentStatusPatch('VERIFIED')}
                    className="btn-primary btn-sm inline-flex items-center gap-1.5"
                  >
                    {paymentActionLoading === 'VERIFIED' ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    Verified
                  </button>
                  <button
                    type="button"
                    disabled={!!paymentActionLoading}
                    onClick={() => {
                      setPaymentActionMode('REJECTED')
                      if (String(paymentConfirmText).trim() === 'CONFIRM' && String(paymentRejectionReason).trim()) {
                        runPaymentStatusPatch('REJECTED')
                      }
                    }}
                    className="btn-danger btn-sm inline-flex items-center gap-1.5"
                  >
                    {paymentActionLoading === 'REJECTED' ? <Loader2 size={13} className="animate-spin" /> : <X size={13} />}
                    Reject
                  </button>
                </div>
              </div>
            )}

            <div className="text-xs text-text-muted bg-bg-elevated border border-bg-border rounded-lg px-4 py-3">
              Pending payments can be verified or rejected from here after typing CONFIRM. Rejections also require a reason.
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
