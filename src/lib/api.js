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
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...requestOptions,
    headers: {
      Accept: 'application/json',
      ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
      ...optionHeaders,
    },
  })

  const payload = response.status === 204 ? null : await response.json().catch(() => null)

  if (!response.ok) {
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

export const storeCustomerApi = {
  lookup: (details) => storeApiRequest('/api/v1/store/customers/lookup', {
    method: 'POST',
    body: JSON.stringify(details),
  }),
  register: (details) => storeApiRequest('/api/v1/store/customers/register', {
    method: 'POST',
    body: JSON.stringify(details),
  }),
}

