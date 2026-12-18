/* PhishGuard API client — talks to the FastAPI backend. */

// Dev (vite): talk to the local uvicorn on :8000.
// Production build: same origin — the backend serves this bundle itself
// (single-service deploys such as Render), so no CORS and no hardcoded host.
// VITE_API_URL overrides both when the API lives elsewhere.
const BASE = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:8000' : window.location.origin)
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    })
  } catch {
    throw new ApiError(
      `Backend unreachable at ${BASE}. Start it with: python -m uvicorn main:app --reload`,
      0,
    )
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    if (data && data.detail) {
      detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)
    }
    throw new ApiError(detail, res.status)
  }
  return data
}

export const api = {
  base: BASE,
  health: () => request('/health'),
  models: () => request('/api/v1/models'),
  statistics: () => request('/api/v1/statistics'),
  history: (limit = 20, offset = 0) => request(`/api/v1/history?limit=${limit}&offset=${offset}`),
  deleteHistory: (id) => request(`/api/v1/history/${id}`, { method: 'DELETE' }),
  analyzeEmail: (text) =>
    request('/api/v1/analyze/email', { method: 'POST', body: JSON.stringify({ text }) }),
  analyzeSms: (text) =>
    request('/api/v1/analyze/sms', { method: 'POST', body: JSON.stringify({ text }) }),
  analyzeBatch: (messageType, messages) =>
    request('/api/v1/analyze/batch', {
      method: 'POST',
      body: JSON.stringify({ message_type: messageType, messages }),
    }),
}
