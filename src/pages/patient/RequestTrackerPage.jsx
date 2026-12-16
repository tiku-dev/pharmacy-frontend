/**
 * Live Stock Request Tracker Page (`/requests/:id`).
 *
 * Connects to Django Channels via WebSocket (`ws/requests/<id>/`) with a
 * 5-second polling fallback so incoming pharmacy quotes (whether answered on
 * the Pharmacy Dashboard OR via WhatsApp) appear automatically in real time.
 */

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  CheckCircle2,
  XCircle,
  MessageCircle,
  Phone,
  Navigation,
  Lock,
  Radio,
  ShieldCheck,
} from 'lucide-react'
import { api, buildWsUrl } from '../../api/client'
import { useLanguage } from '../../context/LanguageContext'
import ReservationModal from '../../components/ReservationModal'

export default function RequestTrackerPage() {
  const { id } = useParams()
  const { t } = useLanguage()

  const [stockRequest, setStockRequest] = useState(null)
  const [wsConnected, setWsConnected] = useState(false)
  const [selectedQuote, setSelectedQuote] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchRequest = useCallback(async () => {
    try {
      const data = await api.getStockRequest(id)
      setStockRequest(data)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchRequest()

    // Connect WebSocket for instant updates
    const ws = new WebSocket(buildWsUrl(`/ws/requests/${id}/`))
    ws.onopen = () => setWsConnected(true)
    ws.onclose = () => setWsConnected(false)
    ws.onmessage = () => {
      // Refresh full state whenever a new quote or reservation arrives
      fetchRequest()
    }

    // Gentle polling fallback in case WebSocket is unavailable
    const poll = setInterval(fetchRequest, 5000)

    return () => {
      ws.close()
      clearInterval(poll)
    }
  }, [id, fetchRequest])

  if (loading || !stockRequest) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-slate-500">
        Loading...
      </div>
    )
  }

  const activeReservation = stockRequest.reservations?.[0] || null

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 pb-24 md:pb-10">
      {/* Request Summary Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                {stockRequest.short_code}
              </span>
              <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                {stockRequest.status}
              </span>
            </div>
            <h1 className="mt-2 text-lg font-bold text-slate-900">{t('trackerTitle')}</h1>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span
              className={`h-2 w-2 rounded-full ${
                wsConnected ? 'animate-pulse bg-emerald-500' : 'bg-amber-400'
              }`}
            />
            {t('liveConnected')}
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          <strong>Médicaments:</strong> {stockRequest.meds_summary}
          {stockRequest.notes && <div className="mt-1 text-xs text-slate-500">{stockRequest.notes}</div>}
        </div>

        <p className="mt-2 text-xs text-slate-500">
          <Radio className="mr-1 inline h-3.5 w-3.5 text-teal-600" />
          {stockRequest.pinged_pharmacies_detail?.length || 0} {t('pingedCount')}
        </p>
      </div>

      {/* Confirmed 2-Hour Reservation Banner */}
      {activeReservation && (
        <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">
                <Lock className="h-3.5 w-3.5" />
                {t('reservedBadge')}
              </span>
              <h2 className="mt-2 text-lg font-bold text-emerald-950">
                {activeReservation.pharmacy_name}
              </h2>
              <p className="text-xs text-emerald-800">{activeReservation.pharmacy_landmark}</p>
            </div>

            <div className="rounded-xl bg-white px-4 py-2.5 text-center shadow-xs">
              <div className="text-[11px] font-semibold uppercase text-slate-500">
                {t('pickupCode')}
              </div>
              <div className="text-xl font-black tracking-wider text-emerald-800">
                {activeReservation.pickup_code}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200 pt-3 text-xs text-emerald-900">
            <span>
              <strong>{activeReservation.entered_amount_xaf.toLocaleString()} XAF</strong> (
              {activeReservation.payment_method})
            </span>
            <span>
              {t('heldUntil')}:{' '}
              <strong>{new Date(activeReservation.held_until).toLocaleTimeString()}</strong>
            </span>
          </div>

          <div className="mt-3 flex gap-2">
            <a
              href={`tel:${activeReservation.pharmacy_phone}`}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Phone className="h-3.5 w-3.5" />
              {t('call')}
            </a>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${activeReservation.pharmacy_lat},${activeReservation.pharmacy_lng}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              <Navigation className="h-3.5 w-3.5" />
              {t('directions')}
            </a>
          </div>
        </div>
      )}

      {/* Live Incoming Pharmacy Quotes */}
      <section className="space-y-3">
        {stockRequest.responses?.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            {t('waitingQuotes')}
          </div>
        ) : (
          stockRequest.responses.map((resp) => {
            const p = resp.pharmacy_detail
            return (
              <div
                key={resp.id}
                className={`rounded-2xl border p-4 shadow-xs ${
                  resp.is_available
                    ? 'border-emerald-200 bg-white'
                    : 'border-slate-200 bg-slate-50 opacity-75'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">{p?.name}</h3>
                      {p?.is_verified && <ShieldCheck className="h-4 w-4 text-teal-700" />}
                    </div>
                    <p className="text-xs text-slate-500">
                      {p?.neighborhood} • {resp.distance_km} km •{' '}
                      <span className="font-medium text-teal-700">
                        {resp.channel === 'WHATSAPP' ? t('viaWhatsApp') : t('viaDashboard')}
                      </span>
                    </p>
                  </div>

                  {resp.is_available ? (
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        {t('inStock')}
                      </div>
                      <div className="text-lg font-black text-slate-900">
                        {resp.quoted_price_xaf?.toLocaleString()} XAF
                      </div>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      <XCircle className="h-3.5 w-3.5" />
                      {t('outOfStock')}
                    </span>
                  )}
                </div>

                {resp.is_available && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {!activeReservation && (
                      <button
                        type="button"
                        onClick={() => setSelectedQuote(resp)}
                        className="flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        {t('reserveHold')}
                      </button>
                    )}

                    {p?.whatsapp_link && (
                      <a
                        href={`${p.whatsapp_link}?text=${encodeURIComponent(
                          `Bonjour, concernant ma demande ${stockRequest.short_code} (${stockRequest.meds_summary})...`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        {t('whatsapp')}
                      </a>
                    )}

                    <a
                      href={`tel:${p?.phone_number}`}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {t('call')}
                    </a>
                  </div>
                )}
              </div>
            )
          })
        )}
      </section>

      {/* Simulated Click-and-Hold Modal */}
      {selectedQuote && (
        <ReservationModal
          stockResponse={selectedQuote}
          defaultName={stockRequest.patient_name}
          defaultPhone={stockRequest.patient_phone}
          onClose={() => setSelectedQuote(null)}
          onSuccess={() => {
            setSelectedQuote(null)
            fetchRequest()
          }}
        />
      )}
    </div>
  )
}
