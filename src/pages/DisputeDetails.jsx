import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ChevronDown, ExternalLink, FileText, Loader2, Package, RefreshCw, Send, UserCheck } from 'lucide-react'
import { assignDisputeToSelf, fetchContractById, fetchContractDeliveriesByContractId, fetchContractDeliveryById, resolveDispute } from '../utils/auth'
import { InfoRow, PageHeader, StatusBadge } from '../components/ui'
import { formatCurrency, formatDate } from '../utils/helpers'

export default function DisputeDetails() {
  const { contractId } = useParams()
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deliveries, setDeliveries] = useState([])
  const [deliveriesLoading, setDeliveriesLoading] = useState(true)
  const [deliveriesError, setDeliveriesError] = useState(null)
  const [selectedDeliveryId, setSelectedDeliveryId] = useState(null)
  const [selectedDelivery, setSelectedDelivery] = useState(null)
  const [selectedDeliveryLoading, setSelectedDeliveryLoading] = useState(false)
  const [selectedDeliveryError, setSelectedDeliveryError] = useState(null)
  const [assignLoading, setAssignLoading] = useState(false)
  const [assignError, setAssignError] = useState(null)
  const [resolutionText, setResolutionText] = useState('')
  const [resolveLoading, setResolveLoading] = useState(false)
  const [resolveError, setResolveError] = useState(null)
  const [resolveSuccess, setResolveSuccess] = useState(null)

  const disputeState = String(details?.disputeStatus || details?.status || '').toLowerCase()
  const isUnderReview = disputeState === 'under_review'

  const loadDetails = async (aliveRef = { current: true }) => {
    if (!contractId) {
      setError('Missing contract id')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    setDetails(null)

    try {
      const data = await fetchContractById(contractId)
      if (!aliveRef.current) return
      setDetails(data)
    } catch (e) {
      if (!aliveRef.current) return
      setError(e?.message || 'Failed to load dispute details')
    } finally {
      if (!aliveRef.current) return
      setLoading(false)
    }
  }

  useEffect(() => {
    const aliveRef = { current: true }
    loadDetails(aliveRef)

    return () => {
      aliveRef.current = false
    }
  }, [contractId])

  useEffect(() => {
    const aliveRef = { current: true }

    setSelectedDeliveryId(null)
    setSelectedDelivery(null)
    setSelectedDeliveryError(null)

    const loadDeliveries = async () => {
      if (!contractId) {
        setDeliveriesError('Missing contract id')
        setDeliveriesLoading(false)
        return
      }

      setDeliveriesLoading(true)
      setDeliveriesError(null)

      try {
        const data = await fetchContractDeliveriesByContractId(contractId)
        if (!aliveRef.current) return
        setDeliveries(data)
        setSelectedDeliveryId((currentId) => currentId || data[0]?.id || null)
      } catch (e) {
        if (!aliveRef.current) return
        setDeliveriesError(e?.message || 'Failed to load deliveries')
        setDeliveries([])
        setSelectedDeliveryId(null)
        setSelectedDelivery(null)
      } finally {
        if (!aliveRef.current) return
        setDeliveriesLoading(false)
      }
    }

    loadDeliveries()

    return () => {
      aliveRef.current = false
    }
  }, [contractId])

  useEffect(() => {
    const aliveRef = { current: true }

    const loadSelectedDelivery = async () => {
      if (!selectedDeliveryId) {
        setSelectedDelivery(null)
        setSelectedDeliveryError(null)
        setSelectedDeliveryLoading(false)
        return
      }

      setSelectedDeliveryLoading(true)
      setSelectedDeliveryError(null)

      try {
        const data = await fetchContractDeliveryById(selectedDeliveryId)
        if (!aliveRef.current) return
        setSelectedDelivery(data)
      } catch (e) {
        if (!aliveRef.current) return
        setSelectedDeliveryError(e?.message || 'Failed to load delivery files')
        setSelectedDelivery(null)
      } finally {
        if (!aliveRef.current) return
        setSelectedDeliveryLoading(false)
      }
    }

    loadSelectedDelivery()

    return () => {
      aliveRef.current = false
    }
  }, [selectedDeliveryId])

  useEffect(() => {
    setAssignError(null)
  }, [contractId])

  useEffect(() => {
    setResolutionText('')
    setResolveError(null)
  }, [contractId, isUnderReview])

  const handleAssignToSelf = async () => {
    if (!details?.disputeId) {
      setAssignError('This dispute has no id; cannot assign.')
      return
    }
    setAssignLoading(true)
    setAssignError(null)
    try {
      await assignDisputeToSelf(details.disputeId)
      const refreshed = await fetchContractById(contractId)
      setDetails(refreshed)
    } catch (e) {
      setAssignError(e?.message || 'Failed to assign dispute')
    } finally {
      setAssignLoading(false)
    }
  }

  const handleResolveDispute = async (event) => {
    event.preventDefault()

    if (!details?.disputeId) {
      setResolveError('This dispute has no id; cannot resolve.')
      return
    }

    const resolution = resolutionText.trim()
    if (!resolution) {
      setResolveError('Write the resolved resolution first.')
      return
    }

    setResolveLoading(true)
    setResolveError(null)
    setResolveSuccess(null)

    try {
      const result = await resolveDispute(details.disputeId, resolution)
      const message = result?.message || result?._raw || 'Dispute resolved successfully'
      setResolveSuccess(message)
      setResolutionText('')
      await loadDetails()
    } catch (e) {
      setResolveError(e?.message || 'Failed to resolve dispute')
    } finally {
      setResolveLoading(false)
    }
  }

  const refreshDeliveries = async () => {
    if (!contractId) return
    setDeliveriesLoading(true)
    setDeliveriesError(null)
    setSelectedDeliveryError(null)
    setSelectedDeliveryLoading(false)
    setSelectedDelivery(null)
    setSelectedDeliveryId(null)

    try {
      const data = await fetchContractDeliveriesByContractId(contractId)
      setDeliveries(data)
      setSelectedDeliveryId(data[0]?.id || null)
    } catch (e) {
      setDeliveriesError(e?.message || 'Failed to load deliveries')
      setDeliveries([])
    } finally {
      setDeliveriesLoading(false)
    }
  }

  const formatFileSize = (fileSize) => {
    if (fileSize == null || Number.isNaN(Number(fileSize))) return 'Unknown size'
    const bytes = Number(fileSize)
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Dispute Details" description="Review the full contract record for this dispute">
        <Link to="/disputes" className="btn-secondary btn-sm inline-flex items-center gap-1.5">
          <ArrowLeft size={13} />
          Back to disputes
        </Link>
      </PageHeader>

      <div className="card p-5">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-text-muted">
            <Loader2 size={18} className="animate-spin mr-2 text-primary" />
            Loading details...
          </div>
        ) : error ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-status-danger/20 bg-status-dangerBg/30 px-4 py-3 text-xs text-status-danger">
              {error}
            </div>
            <button
              type="button"
              onClick={() => loadDetails()}
              className="btn-secondary btn-sm inline-flex items-center gap-1.5"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        ) : details ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-status-dangerBg flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={15} className="text-status-danger" />
              </div>
              <div>
                <p className="font-semibold text-text-primary">{details.gigTitle || '—'}</p>
                <StatusBadge status={String(details.disputeStatus || '').toLowerCase()} />
                <p className="text-[11px] text-text-muted mt-1">Contract {contractId}</p>
              </div>
            </div>

            <div className="bg-bg-elevated rounded-lg px-4 py-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <InfoRow label="Dispute reason" value={details.disputeReason || '—'} />
                <InfoRow label="Client" value={details.clientName || '—'} />
                <InfoRow label="Lawyer" value={details.lawyerName || '—'} />
                <InfoRow label="Gig" value={details.gigTitle || '—'} />
                <InfoRow label="Requirements" value={details.requirements || '—'} />
                <InfoRow label="Amount at hire" value={details.priceAtHire != null ? formatCurrency(details.priceAtHire) : '—'} />
              </div>
              <div className="space-y-2">
                <InfoRow label="Lawyer payout" value={details.lawyerPayoutAmount != null ? formatCurrency(details.lawyerPayoutAmount) : '—'} />
                <InfoRow label="Platform fee" value={details.platformFeeAmount != null ? formatCurrency(details.platformFeeAmount) : '—'} />
                <InfoRow label="Payment status" value={<StatusBadge status={String(details.paymentStatus || '').toLowerCase()} />} />
                <InfoRow label="Status" value={<StatusBadge status={String(details.status || '').toLowerCase()} />} />
                <InfoRow label="Created at" value={formatDate(details.createdAt)} />
                <InfoRow label="Updated at" value={formatDate(details.updatedAt)} />
                <InfoRow label="Delivery deadline" value={formatDate(details.deliveryDeadline)} />
                <InfoRow label="Dispute opened at" value={formatDate(details.disputeOpenedAt)} />
                <InfoRow label="Dispute resolved at" value={formatDate(details.disputeResolvedAt)} />
              </div>
            </div>

            {String(details.status || '').toLowerCase() === 'disputed' && (
              <div className="border-t border-bg-border pt-4 flex items-start gap-3">
                <div className="flex-1">
                  {assignError && (
                    <p className="text-xs text-status-danger bg-status-dangerBg/30 border border-status-danger/20 rounded px-3 py-2 mb-2">
                      {assignError}
                    </p>
                  )}
                </div>
                <div className="w-48">
                  <button
                    type="button"
                    disabled={assignLoading}
                    onClick={handleAssignToSelf}
                    className="btn btn-primary w-full inline-flex items-center justify-center gap-2"
                  >
                    {assignLoading ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
                    Review
                  </button>
                </div>
              </div>
            )}

            {isUnderReview && (
              <form onSubmit={handleResolveDispute} className="border-t border-bg-border pt-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-text-primary">Resolve dispute</p>
                    <p className="text-xs text-text-muted mt-0.5">Write the final resolution and press Enter to submit.</p>
                  </div>
                  <button
                    type="submit"
                    disabled={resolveLoading || !resolutionText.trim()}
                    className="btn btn-primary inline-flex items-center gap-2"
                  >
                    {resolveLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    Enter
                  </button>
                </div>

                {resolveError && (
                  <p className="text-xs text-status-danger bg-status-dangerBg/30 border border-status-danger/20 rounded px-3 py-2">
                    {resolveError}
                  </p>
                )}

                <textarea
                  value={resolutionText}
                  onChange={(event) => setResolutionText(event.target.value)}
                  rows={4}
                  placeholder="Write the Resolved Resolution"
                  className="w-full rounded-lg border border-bg-border bg-bg-base px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-primary"
                />
              </form>
            )}

            {resolveSuccess && (
              <p className="text-xs text-status-success bg-status-successBg/30 border border-status-success/20 rounded px-3 py-2">
                {resolveSuccess}
              </p>
            )}
          </div>
        ) : null}
      </div>

      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Package size={15} className="text-primary" />
              Deliveries
            </p>
            <p className="text-xs text-text-muted mt-0.5">All deliveries recorded for contract {contractId}</p>
          </div>
          <button
            type="button"
            onClick={refreshDeliveries}
            className="btn-secondary btn-sm inline-flex items-center gap-1.5"
          >
            <RefreshCw size={13} />
            Reload
          </button>
        </div>

        {deliveriesLoading ? (
          <div className="flex items-center justify-center py-10 text-text-muted">
            <Loader2 size={18} className="animate-spin mr-2 text-primary" />
            Loading deliveries...
          </div>
        ) : deliveriesError ? (
          <div className="rounded-lg border border-status-danger/20 bg-status-dangerBg/30 px-4 py-3 text-xs text-status-danger">
            {deliveriesError}
          </div>
        ) : deliveries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-bg-border bg-bg-elevated/30 px-4 py-8 text-center">
            <p className="text-sm font-medium text-text-primary">No deliveries yet</p>
            <p className="text-xs text-text-muted mt-1">This contract does not have any recorded deliveries.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
            <div className="space-y-2">
              {deliveries.map((delivery) => {
                const active = selectedDeliveryId === delivery.id
                return (
                  <button
                    key={delivery.id}
                    type="button"
                    onClick={() => setSelectedDeliveryId(delivery.id)}
                    className={`w-full text-left rounded-lg border px-4 py-3 transition-colors ${active ? 'border-primary/30 bg-primary/5' : 'border-bg-border hover:bg-bg-elevated'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-text-primary">Delivery #{delivery.deliveryNumber ?? '—'}</p>
                        <p className="text-[11px] text-text-muted mt-0.5">{formatDate(delivery.deliveredAt)}</p>
                      </div>
                      <ChevronDown size={14} className={`mt-1 text-text-muted transition-transform ${active ? 'rotate-180' : ''}`} />
                    </div>
                    {delivery.deliveryNote && (
                      <p className="text-xs text-text-secondary mt-2">{delivery.deliveryNote}</p>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="rounded-lg border border-bg-border bg-bg-elevated/30 p-4 space-y-4 min-h-[240px]">
              {selectedDeliveryLoading ? (
                <div className="flex items-center justify-center py-10 text-text-muted">
                  <Loader2 size={18} className="animate-spin mr-2 text-primary" />
                  Loading delivery files...
                </div>
              ) : selectedDeliveryError ? (
                <div className="rounded-lg border border-status-danger/20 bg-status-dangerBg/30 px-4 py-3 text-xs text-status-danger">
                  {selectedDeliveryError}
                </div>
              ) : selectedDelivery ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">Delivery #{selectedDelivery.deliveryNumber ?? '—'}</p>
                      <p className="text-xs text-text-muted mt-0.5">Delivery ID: {selectedDelivery.deliveryId || selectedDelivery.id || '—'}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge status={selectedDelivery.completedAt ? 'completed' : 'pending'} />
                      <StatusBadge status={selectedDelivery.revisionRequestedAt ? 'revision requested' : 'submitted'} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <InfoRow label="Delivered at" value={formatDate(selectedDelivery.deliveredAt)} />
                    <InfoRow label="Completed at" value={formatDate(selectedDelivery.completedAt)} />
                    <InfoRow label="Delivery note" value={selectedDelivery.deliveryNote || '—'} />
                    <InfoRow label="Revision note" value={selectedDelivery.revisionNote || '—'} />
                    <InfoRow label="Revision requested" value={formatDate(selectedDelivery.revisionRequestedAt)} />
                    <InfoRow label="Client id" value={selectedDelivery.clientId || '—'} />
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Files</p>
                    {Array.isArray(selectedDelivery.deliveryFiles) && selectedDelivery.deliveryFiles.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedDelivery.deliveryFiles.map((file) => (
                          <a
                            key={file.id}
                            href={file.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-bg-border bg-bg-base p-3 hover:border-primary/30 hover:bg-primary/5 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-md bg-bg-elevated border border-bg-border flex items-center justify-center flex-shrink-0">
                                <FileText size={14} className="text-text-muted" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-medium text-text-primary truncate">{file.fileName || 'Unnamed file'}</p>
                                  <ExternalLink size={13} className="text-text-muted flex-shrink-0 mt-0.5" />
                                </div>
                                <p className="text-[11px] text-text-muted mt-1 truncate">{file.mimeType || 'Unknown type'}</p>
                                <p className="text-[11px] text-text-muted mt-0.5">{formatFileSize(file.fileSize)}</p>
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg border border-dashed border-bg-border bg-bg-base px-4 py-6 text-center text-xs text-text-muted">
                        No files were attached to this delivery.
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-dashed border-bg-border bg-bg-base px-4 py-8 text-center text-xs text-text-muted">
                  Select a delivery to view its file list.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}