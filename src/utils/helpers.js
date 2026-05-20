import clsx from 'clsx'

export const cn = (...args) => clsx(...args)

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount)

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export const initials = (name) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

export const statusConfig = {
  // Lawyer / admin statuses
  pending:    { label: 'Pending',    className: 'badge-warning' },
  approved:   { label: 'Approved',   className: 'badge-success' },
  rejected:   { label: 'Rejected',   className: 'badge-danger' },
  suspended:  { label: 'Suspended',  className: 'badge-danger' },

  // Service statuses
  active:     { label: 'Active',     className: 'badge-success' },
  flagged:    { label: 'Flagged',    className: 'badge-warning' },
  removed:    { label: 'Removed',    className: 'badge-danger' },

  // Dispute statuses
  open:                { label: 'Open',                className: 'badge-warning' },
  under_review:        { label: 'Under Review',        className: 'badge-info' },
  resolved:            { label: 'Resolved',            className: 'badge-success' },
  closed:              { label: 'Closed',              className: 'badge-muted' },

  // Contract statuses
  completed:           { label: 'Completed',          className: 'badge-success' },
  disputed:            { label: 'Disputed',            className: 'badge-danger' },
  cancelled:           { label: 'Cancelled',           className: 'badge-muted' },
  delivered:           { label: 'Delivered',           className: 'badge-info' },
  revision_requested:  { label: 'Revision Requested',  className: 'badge-warning' },

  // Payment statuses
  paid:                { label: 'Paid',                className: 'badge-success' },
  verified:            { label: 'Verified',            className: 'badge-success' },
  pending_verification:{ label: 'Pending Verification',className: 'badge-warning' },
  wrong_credentials:   { label: 'Wrong Credentials',   className: 'badge-danger' },
  refunded:            { label: 'Refunded',            className: 'badge-purple' },
}

export const getStatusBadge = (status) =>
  statusConfig[status] || { label: status, className: 'badge-muted' }
