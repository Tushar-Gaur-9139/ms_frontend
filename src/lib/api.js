const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

/**
 * Sanitizes any error message from APIs to prevent
 * SQL query exposure, database leaks, or internal schema disclosure.
 */
export function sanitizeErrorMessage(message) {
  if (!message || typeof message !== 'string') {
    return 'An unexpected error occurred. Please try again.'
  }

  // Detect SQL query leaks, driver errors, table/column names, or stack traces
  const isSqlLeak =
    /sqlstate|pdoexception|queryexception|syntax error|database error|duplicate entry|foreign key|constraint|column\s+['"`]|table\s+['"`]|select\s+.*from|insert\s+into|update\s+.*set|delete\s+from|connection:\s*mysql/i.test(message)

  if (isSqlLeak) {
    if (/duplicate entry/i.test(message)) {
      return 'A record with matching phone number or email is already registered.'
    }
    return 'An unexpected service error occurred. Please try again or contact support.'
  }

  return message
}

export async function storeApiRequest(path, options = {}) {
  const { headers: optionHeaders, ...requestOptions } = options
  const mutating = !['GET', 'HEAD'].includes((requestOptions.method ?? 'GET').toUpperCase())
  const csrfToken = () => document.cookie.split('; ').find(cookie => cookie.startsWith('XSRF-TOKEN='))?.slice(11)
  if (mutating && !csrfToken()) {
    const csrf = await fetch(`${apiBaseUrl}/sanctum/csrf-cookie`, { credentials: 'include', headers: { Accept: 'application/json' } })
    if (!csrf.ok) throw new Error('Unable to start a secure checkout session. Please refresh and try again.')
  }
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...requestOptions,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(mutating && csrfToken() ? { 'X-XSRF-TOKEN': decodeURIComponent(csrfToken()) } : {}),
      ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
      ...optionHeaders,
    },
  })

  const payload = response.status === 204 ? null : await response.json().catch(() => null)

  if (!response.ok) {
    if (response.status === 401 && !path.endsWith('/login')) window.dispatchEvent(new Event('store-session-expired'))
    let message = payload?.message || 'Something went wrong. Please try again.'
    message = sanitizeErrorMessage(message)

    const sanitizedErrors = {}
    if (payload?.errors && typeof payload.errors === 'object') {
      for (const [key, errList] of Object.entries(payload.errors)) {
        if (Array.isArray(errList)) {
          sanitizedErrors[key] = errList.map((e) => sanitizeErrorMessage(e))
        } else if (typeof errList === 'string') {
          sanitizedErrors[key] = [sanitizeErrorMessage(errList)]
        }
      }
    }

    const error = new Error(message)
    error.status = response.status
    error.errors = sanitizedErrors
    throw error
  }

  return payload
}

export const storeAuthApi = {
  me: () => storeApiRequest('/api/v1/store/auth/me', { cache: 'no-store' }),
  updateProfile: details => storeApiRequest('/api/v1/store/auth/me', { method: 'PUT', body: JSON.stringify(details) }),
  login: details => storeApiRequest('/api/v1/store/auth/login', { method: 'POST', body: JSON.stringify(details) }),
  register: details => storeApiRequest('/api/v1/store/auth/register', { method: 'POST', body: JSON.stringify(details) }),
  logout: () => storeApiRequest('/api/v1/store/auth/logout', { method: 'POST' }),
}

export const storeCartApi = {
  get: () => storeApiRequest('/api/v1/store/cart', { cache: 'no-store' }),
  add: (itemId, quantity = 1) => storeApiRequest('/api/v1/store/cart/items', { method: 'POST', body: JSON.stringify({ item_id: Number(itemId), quantity }) }),
  update: (itemId, quantity) => storeApiRequest(`/api/v1/store/cart/items/${Number(itemId)}`, { method: 'PATCH', body: JSON.stringify({ quantity }) }),
  remove: itemId => storeApiRequest(`/api/v1/store/cart/items/${Number(itemId)}`, { method: 'DELETE' }),
  merge: items => storeApiRequest('/api/v1/store/cart/merge', { method: 'POST', body: JSON.stringify({ items }) }),
  clear: () => storeApiRequest('/api/v1/store/cart', { method: 'DELETE' }),
}

