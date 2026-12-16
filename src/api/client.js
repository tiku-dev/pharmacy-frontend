/**
 * Centralized API client for talking to our Django REST Framework backend
 * and building WebSocket URLs for Django Channels.
 *
 * All requests use relative `/api/...` paths so Vite's dev proxy forwards them
 * cleanly to http://127.0.0.1:8000 without CORS issues.
 */

async function request(path, options = {}) {
  const token = localStorage.getItem('pharmacm_token')
  const headers = { ...(options.headers || {}) }

  // Only set JSON content-type when not sending FormData (file uploads)
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(path, { ...options, headers })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.detail || `Request failed (${response.status})`)
  }
  return data
}

/** Build a ws:// or wss:// URL matching the current browser host. */
export function buildWsUrl(wsPath) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}${wsPath}`
}

export const api = {
  // --- Pharmacies ---
  getPharmacies(params = {}) {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
    })
    return request(`/api/pharmacies/?${qs.toString()}`)
  },
  getGardeDirectory(lat, lng) {
    const qs = new URLSearchParams()
    if (lat && lng) {
      qs.set('lat', String(lat))
      qs.set('lng', String(lng))
    }
    return request(`/api/pharmacies/garde/?${qs.toString()}`)
  },
  getMyPharmacies() {
    return request('/api/pharmacies/mine/')
  },
  updatePharmacyStatus(pharmacyId, body) {
    return request(`/api/pharmacies/${pharmacyId}/status/`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
  },

  // --- Medications ---
  searchMedications(query, lat, lng) {
    const qs = new URLSearchParams({ q: query || '' })
    if (lat && lng) {
      qs.set('lat', String(lat))
      qs.set('lng', String(lng))
    }
    return request(`/api/medications/search/?${qs.toString()}`)
  },

  // --- Stock Requests & Reservations ---
  createStockRequest(formData) {
    return request('/api/requests/', {
      method: 'POST',
      body: formData,
    })
  },
  getStockRequest(requestId) {
    return request(`/api/requests/${requestId}/`)
  },
  getPharmacyInbox(pharmacyId) {
    return request(`/api/requests/pharmacy-inbox/?pharmacy_id=${pharmacyId}`)
  },
  respondToRequest(requestId, body) {
    return request(`/api/requests/${requestId}/respond/`, {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },
  createReservation(body) {
    return request('/api/reservations/', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },

  // --- WhatsApp Console & Simulator ---
  getWhatsAppLogs(pharmacyId) {
    const qs = pharmacyId ? `?pharmacy_id=${pharmacyId}` : ''
    return request(`/api/whatsapp/logs/${qs}`)
  },
  simulateWhatsAppReply(whatsappNumber, message) {
    return request('/api/whatsapp/simulate-reply/', {
      method: 'POST',
      body: JSON.stringify({ whatsapp_number: whatsappNumber, message }),
    })
  },
}
