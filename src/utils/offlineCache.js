/**
 * Offline Cache helper for 'Pharmacies de Garde'.
 *
 * Why this matters in Cameroon:
 * Mobile data can drop late at night. Whenever the app loads online, we store
 * the weekly on-duty pharmacy list (names, landmarks, phone numbers) in
 * localStorage so the patient can still see them and tap `tel:` call buttons
 * with zero internet connection.
 */

const GARDE_CACHE_KEY = 'pharmacm_garde_cache_v1'

export function saveGardeCache(payload) {
  try {
    localStorage.setItem(
      GARDE_CACHE_KEY,
      JSON.stringify({
        cached_at: payload.cached_at || new Date().toISOString(),
        pharmacies: payload.pharmacies || [],
      })
    )
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadGardeCache() {
  try {
    const raw = localStorage.getItem(GARDE_CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
