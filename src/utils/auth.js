const AUTH_STORAGE_KEY = 'legalaid_admin_auth'
export const AUTH_LOGOUT_EVENT = 'legalaid:auth:logout'

function nowMs() {
  return Date.now()
}

function safeJsonParse(value) {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

function notifyAuthLogout() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT))
  }
}

/** Single in-flight refresh so concurrent 401s / expiry checks share one network call. */
let refreshInFlight = null

export function getAuthBaseUrl() {
  const base = import.meta.env.VITE_USER_AUTH
  if (!base) throw new Error('Missing VITE_USER_AUTH env var')
  return String(base).replace(/\/+$/, '')
}

export function getMarketplaceBaseUrl() {
  const base = import.meta.env.VITE_LEGAL_MARKETPLACE
  if (!base) throw new Error('Missing VITE_LEGAL_MARKETPLACE env var')
  return String(base).replace(/\/+$/, '')
}

export function readAuthSession() {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY)
  if (!raw) return null
  const parsed = safeJsonParse(raw)
  if (!parsed || typeof parsed !== 'object') return null
  return parsed
}

export function writeAuthSession(session) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

export function getAccessToken() {
  const s = readAuthSession()
  return s?.accessToken || null
}

export function getRefreshToken() {
  const s = readAuthSession()
  return s?.refreshToken || null
}

export function getAuthUser() {
  const s = readAuthSession()
  return s?.user || null
}

export function isAccessTokenValid(session, { skewMs = 30_000 } = {}) {
  if (!session?.accessToken) return false
  const issuedAtMs = Number(session.issuedAtMs)
  const expiresInSec = Number(session.expiresIn)
  if (!Number.isFinite(issuedAtMs) || !Number.isFinite(expiresInSec)) return false
  const expiresAt = issuedAtMs + expiresInSec * 1000
  return nowMs() < expiresAt - skewMs
}

async function jsonFetch(url, { method = 'GET', body, headers } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const text = await res.text()
  const data = text ? safeJsonParse(text) : null

  if (!res.ok) {
    const msg = data?.message || data?.error || `Request failed (${res.status})`
    const err = new Error(msg)
    err.status = res.status
    err.data = data
    throw err
  }

  return data
}

async function parseFetchResponse(res) {
  const text = await res.text()
  if (!text) return null
  const parsed = safeJsonParse(text)
  return parsed !== null ? parsed : { _raw: text }
}

function shouldAttemptTokenRefresh(status, data) {
  if (status === 401) return true
  if (!data || typeof data !== 'object') return false
  const code = String(data.error || data.code || '').toLowerCase()
  if (code === 'token_expired' || code === 'jwt expired' || code === 'jwt_expired') return true
  if (code.includes('token') && code.includes('expir')) return true
  const msg = String(data.message || '').toLowerCase()
  return msg.includes('token expired') || msg.includes('jwt expired') || msg.includes('expired jwt')
}

/**
 * Runs POST /auth/refresh using the stored refresh token.
 * Deduplicates concurrent callers; clears session + notifies on failure.
 */
async function runRefreshFromStoredSession() {
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    try {
      const session = readAuthSession()
      const rt = session?.refreshToken
      if (!rt) {
        clearAuthSession()
        notifyAuthLogout()
        throw new Error('No refresh token')
      }
      return await refreshAccessToken(rt)
    } catch (e) {
      clearAuthSession()
      notifyAuthLogout()
      throw e
    } finally {
      refreshInFlight = null
    }
  })()

  return refreshInFlight
}

export async function loginWithEmailPassword({ email, password }) {
  const base = getAuthBaseUrl()
  const data = await jsonFetch(`${base}/auth/login`, {
    method: 'POST',
    body: { email, password },
  })

  const session = {
    accessToken: data?.accessToken,
    refreshToken: data?.refreshToken,
    tokenType: data?.tokenType || 'Bearer',
    expiresIn: data?.expiresIn, // seconds
    issuedAtMs: nowMs(),
    user: data?.user || null,
  }

  if (!session.accessToken || !session.refreshToken || !session.expiresIn) {
    throw new Error('Login response missing tokens')
  }

  writeAuthSession(session)
  return session
}

export async function refreshAccessToken(refreshToken) {
  const base = getAuthBaseUrl()
  const data = await jsonFetch(`${base}/auth/refresh`, {
    method: 'POST',
    body: { refreshToken },
  })

  const prev = readAuthSession()
  const next = {
    accessToken: data?.accessToken,
    refreshToken: data?.refreshToken ?? prev?.refreshToken,
    tokenType: data?.tokenType || 'Bearer',
    expiresIn: data?.expiresIn ?? prev?.expiresIn,
    issuedAtMs: nowMs(),
    user: data?.user ?? prev?.user ?? null,
  }

  if (!next.accessToken || !next.refreshToken || !next.expiresIn) {
    throw new Error('Refresh response missing tokens')
  }

  writeAuthSession(next)
  return next
}

/**
 * Ensures you have a non-expired access token (client-side clock).
 * Uses a single shared refresh when the access token is expired.
 */
export async function getValidAccessToken() {
  const session = readAuthSession()
  if (!session) return null

  if (isAccessTokenValid(session)) return session.accessToken

  if (!session.refreshToken) {
    clearAuthSession()
    notifyAuthLogout()
    return null
  }

  try {
    const next = await runRefreshFromStoredSession()
    return next.accessToken
  } catch {
    return null
  }
}

/**
 * Authenticated fetch against a service base URL:
 * - attaches Bearer access token (refreshes proactively when expired)
 * - on 401 / token-expired body: one mutexed refresh, then retries the request once
 * - does not clear session if retry fails for non-auth reasons; clears + notifies only when refresh fails
 */
async function authenticatedFetch(base, path, options = {}) {
  const url = path.startsWith('http') ? path : `${base}${path.startsWith('/') ? path : `/${path}`}`

  const mergeHeaders = (bearer) => {
    const h = new Headers()
    h.set('Accept', 'application/json')
    const incoming = options.headers
    if (incoming instanceof Headers) {
      incoming.forEach((v, k) => h.set(k, v))
    } else if (incoming && typeof incoming === 'object') {
      for (const [k, v] of Object.entries(incoming)) {
        if (v != null) h.set(k, String(v))
      }
    }
    if (options.body != null && !h.has('Content-Type')) {
      h.set('Content-Type', 'application/json')
    }
    h.set('Authorization', `Bearer ${bearer}`)
    return h
  }

  const buildBody = () => {
    const body = options.body
    if (body == null || body === undefined) return undefined
    if (typeof body === 'string' || body instanceof FormData || body instanceof Blob) return body
    return JSON.stringify(body)
  }

  const { headers: _h, body: _b, ...fetchRest } = options

  const doFetch = (bearer) =>
    fetch(url, {
      ...fetchRest,
      headers: mergeHeaders(bearer),
      body: buildBody(),
    })

  let token = await getValidAccessToken()
  if (!token) {
    const err = new Error('Not authenticated')
    err.status = 401
    throw err
  }

  let res = await doFetch(token)
  let data = await parseFetchResponse(res)

  if (res.ok) return data

  const tryRefresh = shouldAttemptTokenRefresh(res.status, data)

  if (tryRefresh) {
    try {
      await runRefreshFromStoredSession()
      token = getAccessToken()
      if (!token) throw new Error('Missing access token after refresh')
      res = await doFetch(token)
      data = await parseFetchResponse(res)
      if (res.ok) return data
    } catch (e) {
      const err = new Error(e?.message || 'Session expired. Please sign in again.')
      err.status = 401
      err.cause = e
      throw err
    }

    if (res.status === 401) {
      const err = new Error(data?.message || data?.error || 'Unauthorized')
      err.status = 401
      err.data = data
      throw err
    }
  }

  const msg = data?.message || data?.error || `Request failed (${res.status})`
  const err = new Error(msg)
  err.status = res.status
  err.data = data
  throw err
}

/** Authenticated fetch against `VITE_USER_AUTH`. */
export async function authFetch(path, options = {}) {
  return authenticatedFetch(getAuthBaseUrl(), path, options)
}

/** Authenticated fetch against `VITE_LEGAL_MARKETPLACE`. */
export async function marketplaceFetch(path, options = {}) {
  return authenticatedFetch(getMarketplaceBaseUrl(), path, options)
}

/** Admin bkash payments by payment status. */
export async function fetchAdminBkashPaymentsByStatus(apiStatus, page = 0) {
  if (apiStatus == null || apiStatus === '') {
    throw new Error('Missing payment status')
  }

  const query = new URLSearchParams({
    status: String(apiStatus),
    page: String(page),
  })

  const data = await marketplaceFetch(`/api/bkash-payments/admin?${query.toString()}`, {
    method: 'GET',
  })

  return Array.isArray(data) ? data : []
}

/** Admin bkash payment details by payment id. */
export async function fetchAdminBkashPaymentById(paymentId) {
  if (paymentId == null || paymentId === '') {
    throw new Error('Missing payment id')
  }

  return marketplaceFetch(`/api/bkash-payments/admin/${encodeURIComponent(String(paymentId))}`, {
    method: 'GET',
  })
}

/** Verify or reject an admin bkash payment. */
export async function patchAdminBkashPaymentStatus(paymentId, status, rejectionReason) {
  if (paymentId == null || paymentId === '') {
    throw new Error('Missing payment id')
  }

  const upper = String(status || '').toUpperCase()
  if (upper !== 'VERIFIED' && upper !== 'REJECTED') {
    throw new Error('Status must be VERIFIED or REJECTED')
  }

  const body = { status: upper }

  if (upper === 'REJECTED') {
    const reason = String(rejectionReason || '').trim()
    if (!reason) {
      throw new Error('Rejection reason is required')
    }
    body.rejectionReason = reason
  }

  return marketplaceFetch(`/api/bkash-payments/admin/${encodeURIComponent(String(paymentId))}`, {
    method: 'PATCH',
    body,
  })
}

export function logout() {
  clearAuthSession()
  notifyAuthLogout()
}

/** Admin lawyer directory by application status (backend path segment). */
export async function fetchAdminLawyersByStatus(apiStatus) {
  const data = await authFetch(`/auth/lawyer/admin/${encodeURIComponent(apiStatus)}`, {
    method: 'GET',
  })
  return Array.isArray(data) ? data : []
}

/**
 * Approve or reject a lawyer application (admin).
 * PATCH `{base}/auth/lawyer/admin/{lawyerId}/{APPROVED|REJECTED}`
 */
export async function patchLawyerAdminStatus(lawyerId, status) {
  if (lawyerId == null || lawyerId === '') {
    throw new Error('Missing lawyer id')
  }
  const upper = String(status).toUpperCase()
  if (upper !== 'APPROVED' && upper !== 'REJECTED') {
    throw new Error('Status must be APPROVED or REJECTED')
  }

  return authFetch(
    `/auth/lawyer/admin/${encodeURIComponent(String(lawyerId))}/${encodeURIComponent(upper)}`,
    { method: 'PATCH' }
  )
}

/** Admin disputes by status (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `CLOSED`). */
export async function fetchDisputesByStatus(apiStatus) {
  const data = await marketplaceFetch(
    `/api/disputes/${encodeURIComponent(apiStatus)}`,
    { method: 'GET' }
  )
  return Array.isArray(data) ? data : []
}

/** Admin contract details by contract id. */
export async function fetchContractById(contractId) {
  if (contractId == null || contractId === '') {
    throw new Error('Missing contract id')
  }

  return marketplaceFetch(`/api/contract/${encodeURIComponent(String(contractId))}`, {
    method: 'GET',
  })
}

/** All deliveries for a specific contract. */
export async function fetchContractDeliveriesByContractId(contractId) {
  if (contractId == null || contractId === '') {
    throw new Error('Missing contract id')
  }

  const data = await marketplaceFetch(
    `/api/contract-deliveries/contract/${encodeURIComponent(String(contractId))}`,
    { method: 'GET' }
  )

  return Array.isArray(data) ? data : []
}

/** Full details for a specific delivery, including attached files. */
export async function fetchContractDeliveryById(deliveryId) {
  if (deliveryId == null || deliveryId === '') {
    throw new Error('Missing delivery id')
  }

  return marketplaceFetch(`/api/contract-deliveries/${encodeURIComponent(String(deliveryId))}`, {
    method: 'GET',
  })
}

/** Assign the authenticated admin to review an open dispute (moves to UNDER_REVIEW). */
export async function assignDisputeToSelf(disputeId) {
  if (disputeId == null || disputeId === '') {
    throw new Error('Missing dispute id')
  }
  return marketplaceFetch(`/api/disputes/${encodeURIComponent(String(disputeId))}`, {
    method: 'PATCH',
  })
}

/** Resolve an under-review dispute with an admin resolution note. */
export async function resolveDispute(disputeId, disputeResolution) {
  if (disputeId == null || disputeId === '') {
    throw new Error('Missing dispute id')
  }
  const resolution = String(disputeResolution || '').trim()
  if (!resolution) {
    throw new Error('Resolution is required')
  }

  return marketplaceFetch(`/api/disputes/${encodeURIComponent(String(disputeId))}/resolved`, {
    method: 'PATCH',
    body: {
      dipsuteResolution: resolution,
    },
  })
}
