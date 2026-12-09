const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
const TOKEN_KEY = 'civicflow_access_token'
const USER_KEY = 'civicflow_user'

export function getUser() {
  try {
    return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export function saveSession(token, user) {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function saveUser(user) {
  sessionStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const baseUrl = API_BASE_URL.replace(/\/$/, '')
  const endpoint = path.startsWith('/') ? path : `/${path}`
  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers
  })
  const contentType = response.headers.get('content-type') || ''
  const body = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith('/auth/')) {
      clearSession()
      window.location.assign('/login')
    }
    const detail = body?.detail
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(', ')
      : detail || 'Request failed. Please try again.'
    throw new Error(message)
  }
  return body
}

export const CATEGORY_LABELS = {
  road_damage: 'Road damage',
  pothole: 'Pothole',
  streetlight: 'Streetlight',
  drainage: 'Drainage',
  bus_stop: 'Bus stop',
  other: 'Other'
}

export const STATUS_LABELS = {
  pending: 'Pending',
  verified: 'Under review',
  rejected: 'Rejected',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved'
}

export function getApiUrl(path) {
  const baseUrl = API_BASE_URL.replace(/\/$/, '')
  const endpoint = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}${endpoint}`
}

export function presentReport(report) {
  return {
    ...report,
    categoryLabel: CATEGORY_LABELS[report.category] || report.category,
    statusLabel: STATUS_LABELS[report.status] || report.status,
    location: report.address || `${Number(report.latitude).toFixed(4)}, ${Number(report.longitude).toFixed(4)}`,
    date: new Date(report.created_at || report.updated_at).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    }),
    imageUrl: report.image_url ? getApiUrl(report.image_url) : null
  }
}

export function getErrorMessage(error) {
  if (error instanceof TypeError) {
    return 'Could not reach the CivicFlow API. Check that the backend is running.'
  }
  return error.message || 'Something went wrong. Please try again.'
}
