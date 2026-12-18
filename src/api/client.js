/**
 * Centralized API client for talking to our Django REST Framework backend
 * (with SimpleJWT Bearer tokens) and building WebSocket URLs.
 */

function formatApiError(data, statusCode) {
  if (!data || typeof data !== 'object') return `Request failed (${statusCode})`
  if (typeof data.detail === 'string') return data.detail

  // Flatten DRF field validation errors like { phone_number: ["Already exists"] }
  const messages = []
  for (const [field, errs] of Object.entries(data)) {
    if (Array.isArray(errs)) {
      messages.push(`${field}: ${errs.join(', ')}`)
    } else if (typeof errs === 'string') {
      messages.push(`${field}: ${errs}`)
    }
  }
  return messages.length > 0 ? messages.join(' | ') : `Request failed (${statusCode})`
}

async function request(path, options = {}) {
  const token = localStorage.getItem('pharmacm_token')
  const headers = { ...(options.headers || {}) }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(path, { ...options, headers })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(formatApiError(data, response.status))
  }
  return data
}

/** Build a ws:// or wss:// URL matching the current browser host. */
export function buildWsUrl(wsPath) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}${wsPath}`
}

export const api = {
  // --- Auth (SimpleJWT) ---
  login(phoneNumber, password) {
    return request('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ phone_number: phoneNumber, password }),
    })
  },
  registerUser(body) {
    return request('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },
  registerPharmacy(body) {
    return request('/api/auth/register-pharmacy/', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },
  refreshToken(refresh) {
    return request('/api/auth/token/refresh/', {
      method: 'POST',
      body: JSON.stringify({ refresh }),
    })
  },
  getMe() {
    return request('/api/auth/me/')
  },
  getDemoAccounts() {
    return request('/api/auth/demo-accounts/')
  },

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

  // --- Admin Dashboard (requires ADMIN SimpleJWT token) ---
  admin: {
    getOverview() {
      return request('/api/admin/overview/')
    },
    getPharmacies(q = '') {
      return request(`/api/admin/pharmacies/?q=${encodeURIComponent(q)}`)
    },
    getPharmacy(id) {
      return request(`/api/admin/pharmacies/${id}/`)
    },
    createPharmacy(body) {
      return request('/api/admin/pharmacies/', { method: 'POST', body: JSON.stringify(body) })
    },
    updatePharmacy(id, body) {
      return request(`/api/admin/pharmacies/${id}/`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    deletePharmacy(id) {
      return request(`/api/admin/pharmacies/${id}/`, { method: 'DELETE' })
    },
    getMedications(q = '') {
      return request(`/api/admin/medications/?q=${encodeURIComponent(q)}`)
    },
    createMedication(body) {
      return request('/api/admin/medications/', { method: 'POST', body: JSON.stringify(body) })
    },
    updateMedication(id, body) {
      return request(`/api/admin/medications/${id}/`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    deleteMedication(id) {
      return request(`/api/admin/medications/${id}/`, { method: 'DELETE' })
    },
    getUsers(q = '') {
      return request(`/api/admin/users/?q=${encodeURIComponent(q)}`)
    },
    updateUser(id, body) {
      return request(`/api/admin/users/${id}/`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    deleteUser(id) {
      return request(`/api/admin/users/${id}/`, { method: 'DELETE' })
    },
    getActivity() {
      return request('/api/admin/activity/')
    },
    updateRequest(id, body) {
      return request(`/api/admin/requests/${id}/`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    deleteRequest(id) {
      return request(`/api/admin/requests/${id}/`, { method: 'DELETE' })
    },
    updateReservation(id, body) {
      return request(`/api/admin/reservations/${id}/`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    getWhatsAppLogs(direction = '') {
      return request(`/api/admin/whatsapp-logs/?direction=${encodeURIComponent(direction)}`)
    },
  },
}
