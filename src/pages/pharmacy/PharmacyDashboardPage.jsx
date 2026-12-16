/**
 * Pharmacy Dashboard (`/pharmacy`).
 *
 * Gives pharmacists everything they need on one lightweight screen:
 * 1. ONPC Verified License Badge + 1-Tap Open/Closed & Garde Schedule toggles.
 * 2. Live Incoming Stock Pings (WebSocket + polling fallback) with 1-tap reply.
 * 3. Active 2-Hour Click-and-Hold Reservations with pickup codes.
 * 4. WhatsApp Cloud API Console + Local Reply Simulator to test inbound webhook replies.
 */

import { useCallback, useEffect, useState } from 'react'
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Send,
  Lock,
  Power,
  Moon,
  FileImage,
} from 'lucide-react'
import { api, buildWsUrl } from '../../api/client'
import { useLanguage } from '../../context/LanguageContext'

export default function PharmacyDashboardPage() {
  const { t } = useLanguage()

  const [pharmacies, setPharmacies] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [inbox, setInbox] = useState({ requests: [], reservations: [] })
  const [priceInputs, setPriceInputs] = useState({})
  const [waState, setWaState] = useState({ mode: 'SANDBOX', logs: [] })
  const [simMessage, setSimMessage] = useState('OUI 3500')
  const [simFeedback, setSimFeedback] = useState('')
  const [busyId, setBusyId] = useState(null)

  const activePharmacy = pharmacies.find((p) => p.id === selectedId) || null

  // 1. Load pharmacies available to this pharmacist
  useEffect(() => {
    api.getMyPharmacies().then((list) => {
      setPharmacies(list)
      if (list.length > 0) setSelectedId(list[0].id)
    })
  }, [])

  // 2. Load incoming stock pings, reservations, and WhatsApp logs for selected pharmacy
  const refreshDashboard = useCallback(async () => {
    if (!selectedId) return
    try {
      const [inboxData, waData] = await Promise.all([
        api.getPharmacyInbox(selectedId),
        api.getWhatsAppLogs(selectedId),
      ])
      setInbox(inboxData)
      setWaState(waData)
    } catch {
      // Keep previous state on transient network error
    }
  }, [selectedId])

  useEffect(() => {
    if (!selectedId) return
    const initialTimer = setTimeout(refreshDashboard, 0)

    // Connect WebSocket for live incoming pings & new reservations
    const ws = new WebSocket(buildWsUrl(`/ws/pharmacy/${selectedId}/`))
    ws.onmessage = () => refreshDashboard()

    const poll = setInterval(refreshDashboard, 6000)
    return () => {
      clearTimeout(initialTimer)
      ws.close()
      clearInterval(poll)
    }
  }, [selectedId, refreshDashboard])

  async function handleToggleStatus(patch) {
    if (!activePharmacy) return
    const updated = await api.updatePharmacyStatus(activePharmacy.id, patch)
    setPharmacies((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  async function handleQuickReply(reqId, isAvailable) {
    if (!activePharmacy) return
    setBusyId(reqId)
    try {
      const priceVal = priceInputs[reqId] || 3500
      await api.respondToRequest(reqId, {
        pharmacy_id: activePharmacy.id,
        is_available: isAvailable,
        quoted_price_xaf: isAvailable ? Number(priceVal) : null,
      })
      await refreshDashboard()
    } finally {
      setBusyId(null)
    }
  }

  async function handleSimulateWhatsApp(e) {
    e.preventDefault()
    if (!activePharmacy || !simMessage.trim()) return
    setSimFeedback('')
    try {
      const res = await api.simulateWhatsAppReply(activePharmacy.whatsapp_number, simMessage)
      setSimFeedback(`OK (${res.short_code}) — live quote pushed to patient!`)
      await refreshDashboard()
    } catch (err) {
      setSimFeedback(`Error: ${err.message}`)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 pb-24 md:pb-10">
      {/* Top Pharmacy Selector & Status Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t('pharmacyDashTitle')}</h1>
            {activePharmacy && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                {activePharmacy.is_verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-800">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t('verifiedBadge')} — {activePharmacy.onpc_license_number}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                    {t('pendingVerification')} — {activePharmacy.onpc_license_number}
                  </span>
                )}
                <span>• {activePharmacy.neighborhood}</span>
                <span>• WA: {activePharmacy.whatsapp_number}</span>
              </div>
            )}
          </div>

          {/* Demo Pharmacy Switcher */}
          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500">
              {t('selectPharmacy')}
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="mt-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              {pharmacies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.neighborhood})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 1-Tap Open & Garde Toggles */}
        {activePharmacy && (
          <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => handleToggleStatus({ is_open: !activePharmacy.is_open })}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activePharmacy.is_open
                  ? 'bg-sky-100 text-sky-900 hover:bg-sky-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Power className="h-4 w-4" />
              {activePharmacy.is_open ? t('toggleOpen') : t('toggleClosed')}
            </button>

            <button
              type="button"
              onClick={() =>
                handleToggleStatus({
                  is_on_garde: !activePharmacy.is_on_garde,
                  garde_hours: 24,
                })
              }
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activePharmacy.is_on_garde
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Moon className="h-4 w-4" />
              {t('toggleGarde')}: {activePharmacy.is_on_garde ? 'ON (24h)' : 'OFF'}
            </button>
          </div>
        )}
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Incoming Live Stock Pings + Active Holds */}
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">{t('incomingPings')}</h2>

            {inbox.requests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                {t('noIncomingPings')}
              </div>
            ) : (
              inbox.requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                        {req.short_code}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {req.distance_from_pharmacy_km} km • {req.patient_name}
                      </span>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {req.status}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-slate-900">{req.meds_summary}</p>
                  {req.notes && <p className="mt-0.5 text-xs text-slate-500">{req.notes}</p>}

                  {req.prescription_image_url && (
                    <a
                      href={req.prescription_image_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 underline"
                    >
                      <FileImage className="h-3.5 w-3.5" />
                      Voir photo d’ordonnance
                    </a>
                  )}

                  {/* Already answered badge or 1-tap reply controls */}
                  {req.my_response ? (
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                      <span>
                        {t('answered')} ({req.my_response.channel}):{' '}
                        {req.my_response.is_available
                          ? `${req.my_response.quoted_price_xaf?.toLocaleString()} XAF`
                          : t('outOfStock')}
                      </span>
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min="100"
                        placeholder={t('pricePlaceholder')}
                        value={priceInputs[req.id] ?? ''}
                        onChange={(e) =>
                          setPriceInputs({ ...priceInputs, [req.id]: e.target.value })
                        }
                        className="w-40 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:border-teal-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => handleQuickReply(req.id, true)}
                        className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t('markInStock')}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => handleQuickReply(req.id, false)}
                        className="flex items-center gap-1 rounded-xl bg-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-300"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {t('markOutOfStock')}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>

          {/* Active 2-Hour Holds */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">{t('activeHolds')}</h2>
            {inbox.reservations.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-500">
                {t('noActiveHolds')}
              </div>
            ) : (
              inbox.reservations.map((res) => (
                <div
                  key={res.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-emerald-700" />
                      <span className="font-black text-emerald-950">{res.pickup_code}</span>
                      <span className="text-xs font-semibold text-emerald-800">
                        • {res.entered_amount_xaf.toLocaleString()} XAF ({res.payment_method})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">
                      {res.meds_summary} — {res.patient_name} ({res.patient_phone})
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-emerald-800">
                    {t('heldUntil')}: {new Date(res.held_until).toLocaleTimeString()}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>

        {/* Right: WhatsApp Cloud API Console & Live Webhook Reply Simulator */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-bold text-slate-900">{t('waConsoleTitle')}</h2>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  waState.mode === 'LIVE'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {waState.mode}
              </span>
            </div>

            {/* Simulator Form */}
            <form onSubmit={handleSimulateWhatsApp} className="mt-4 space-y-2.5 rounded-xl bg-slate-50 p-3.5">
              <div className="text-xs font-bold text-slate-800">{t('waSimTitle')}</div>
              <p className="text-[11px] text-slate-500">{t('waSimHint')}</p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={simMessage}
                  onChange={(e) => setSimMessage(e.target.value)}
                  placeholder="OUI 4500"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  {t('waSendSim')}
                </button>
              </div>

              {simFeedback && (
                <div className="text-[11px] font-semibold text-teal-800">{simFeedback}</div>
              )}
            </form>

            {/* Outbound / Inbound WhatsApp Logs */}
            <div className="mt-4">
              <h3 className="text-xs font-bold uppercase text-slate-500">{t('waLogsTitle')}</h3>
              <div className="mt-2 max-h-[380px] space-y-2 overflow-y-auto pr-1">
                {waState.logs.length === 0 ? (
                  <p className="text-xs text-slate-400">No WhatsApp messages yet.</p>
                ) : (
                  waState.logs.map((log) => (
                    <div
                      key={log.id}
                      className={`rounded-xl p-3 text-xs ${
                        log.direction === 'INBOUND'
                          ? 'ml-4 bg-emerald-50 text-emerald-950'
                          : 'mr-4 bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-500">
                        <span>
                          {log.direction} • {log.delivery_status}
                        </span>
                        <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                      </div>
                      <pre className="mt-1 whitespace-pre-wrap font-sans text-xs">
                        {log.message_body}
                      </pre>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
