/**
 * Pharmacy Verification Review Modal.
 *
 * Shows the admin EVERY submitted registration field (pharmacy & ONPC license,
 * linked pharmacist owner account, contact links, GPS coordinates, and an
 * embedded Leaflet mini-map) BEFORE allowing them to confirm verification.
 */

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet'
import {
  X,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Phone,
  MessageCircle,
  Mail,
  Navigation,
  Building2,
  User,
  MapPin,
  Clock,
} from 'lucide-react'

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export default function PharmacyReviewModal({
  pharmacy,
  loading,
  onClose,
  onVerify,
  onRevoke,
  onDelete,
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)

  // Close cleanly on Escape key
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!pharmacy && !loading) return null

  const owner = pharmacy?.owner_detail || null
  const hasCoords =
    pharmacy &&
    typeof pharmacy.latitude === 'number' &&
    typeof pharmacy.longitude === 'number'
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${pharmacy.latitude},${pharmacy.longitude}`
    : ''

  async function runAction(fn) {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pharmacy-review-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="pharmacy-review-title" className="text-lg font-bold text-slate-900">
                {pharmacy?.name || 'Loading pharmacy...'}
              </h2>
              {pharmacy && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    pharmacy.is_verified
                      ? 'bg-teal-100 text-teal-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <ShieldCheck className="h-3 w-3" />
                  {pharmacy.is_verified ? 'Verified' : 'Pending ONPC Verification'}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Review all submitted registration details before confirming ONPC verification.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-xs">
          {loading && !pharmacy ? (
            <div className="py-12 text-center text-slate-500">Loading submitted details...</div>
          ) : (
            pharmacy && (
              <>
                {/* 1. Pharmacy & ONPC Identity */}
                <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                    <Building2 className="h-4 w-4 text-teal-700" />
                    Pharmacy & ONPC Identity
                  </h3>
                  <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] text-slate-500">Pharmacy Name</dt>
                      <dd className="font-bold text-slate-900">{pharmacy.name}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">ONPC License Number</dt>
                      <dd className="font-mono font-bold text-teal-900">
                        {pharmacy.onpc_license_number}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3 w-3" /> Opening Hours
                      </dt>
                      <dd className="font-medium text-slate-800">{pharmacy.opening_hours || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Operational Status</dt>
                      <dd className="mt-0.5 flex flex-wrap gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            pharmacy.is_open
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {pharmacy.is_open ? 'Open' : 'Closed'}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            pharmacy.is_on_garde
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {pharmacy.is_on_garde ? 'De Garde ON' : 'De Garde OFF'}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Submitted At</dt>
                      <dd className="font-medium text-slate-800">{formatDate(pharmacy.created_at)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Last Updated</dt>
                      <dd className="font-medium text-slate-800">{formatDate(pharmacy.updated_at)}</dd>
                    </div>
                  </dl>
                </section>

                {/* 2. Pharmacist / Owner Account */}
                <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                    <User className="h-4 w-4 text-teal-700" />
                    Pharmacist / Owner Account
                  </h3>
                  {owner ? (
                    <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <dt className="text-[11px] text-slate-500">Full Name</dt>
                        <dd className="font-bold text-slate-900">{owner.full_name || '—'}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">Account Phone</dt>
                        <dd className="font-medium text-slate-800">{owner.phone_number}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">Preferred Language</dt>
                        <dd className="font-medium text-slate-800">{owner.language_pref}</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">Account Status</dt>
                        <dd>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              owner.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {owner.is_active ? 'Active' : 'Suspended'}
                          </span>
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-[11px] text-slate-500">Owner Joined</dt>
                        <dd className="font-medium text-slate-800">{formatDate(owner.created_at)}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="mt-2 text-slate-500">
                      No linked owner account (seeded or created directly by an admin).
                    </p>
                  )}
                </section>

                {/* 3. Location & Contact */}
                <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                    <MapPin className="h-4 w-4 text-teal-700" />
                    Location & Contact
                  </h3>
                  <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] text-slate-500">City & Neighborhood</dt>
                      <dd className="font-bold text-slate-900">
                        {pharmacy.neighborhood}, {pharmacy.city}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">GPS Coordinates</dt>
                      <dd className="font-mono font-medium text-slate-800">
                        {hasCoords ? `${pharmacy.latitude}, ${pharmacy.longitude}` : '—'}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] text-slate-500">Address Landmark</dt>
                      <dd className="font-medium text-slate-800">{pharmacy.address_landmark}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Phone Number</dt>
                      <dd className="font-medium text-slate-800">{pharmacy.phone_number}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">WhatsApp Number</dt>
                      <dd className="font-medium text-slate-800">{pharmacy.whatsapp_number}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] text-slate-500">Pharmacy Email</dt>
                      <dd className="font-medium text-slate-800">{pharmacy.email || '—'}</dd>
                    </div>
                  </dl>

                  {/* Quick contact & map links */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={`tel:${pharmacy.phone_number}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    {pharmacy.whatsapp_link && (
                      <a
                        href={pharmacy.whatsapp_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    )}
                    {pharmacy.email && (
                      <a
                        href={`mailto:${pharmacy.email}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-700"
                      >
                        <Mail className="h-3.5 w-3.5" /> Email
                      </a>
                    )}
                    {mapsUrl && (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                      >
                        <Navigation className="h-3.5 w-3.5" /> Open in Google Maps
                      </a>
                    )}
                  </div>

                  {/* Embedded Leaflet mini-map preview */}
                  {hasCoords && (
                    <div className="mt-3 h-[180px] w-full overflow-hidden rounded-xl border border-slate-200">
                      <MapContainer
                        key={`${pharmacy.id}-${pharmacy.latitude}-${pharmacy.longitude}`}
                        center={[pharmacy.latitude, pharmacy.longitude]}
                        zoom={15}
                        scrollWheelZoom={false}
                        className="h-full w-full"
                      >
                        <TileLayer
                          attribution="&copy; OpenStreetMap"
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <CircleMarker
                          center={[pharmacy.latitude, pharmacy.longitude]}
                          radius={10}
                          pathOptions={{ color: '#0f766e', fillColor: '#14b8a6', fillOpacity: 0.9, weight: 2 }}
                        />
                      </MapContainer>
                    </div>
                  )}
                </section>
              </>
            )
          )}
        </div>

        {/* Footer Actions */}
        {pharmacy && (
          <div className="space-y-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
            {!pharmacy.is_verified && (
              <label className="flex cursor-pointer items-start gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-teal-700"
                />
                <span>
                  I have reviewed all submitted details and verified the ONPC license number (
                  <strong className="font-mono">{pharmacy.onpc_license_number}</strong>).
                </span>
              </label>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => runAction(() => onDelete(pharmacy))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {pharmacy.is_verified ? 'Delete Pharmacy' : 'Reject / Delete'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>

                {pharmacy.is_verified ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runAction(() => onRevoke(pharmacy.id))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                  >
                    <ShieldOff className="h-3.5 w-3.5" />
                    Revoke Verification
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!confirmed || busy}
                    onClick={() => runAction(() => onVerify(pharmacy.id))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {busy ? 'Verifying...' : 'Confirm & Verify Pharmacy'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
