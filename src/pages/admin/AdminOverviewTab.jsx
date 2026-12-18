/**
 * Admin Overview Tab: KPI stat cards + 1-click Pending ONPC Approvals queue.
 */

import { Eye, Users, Building2, Pill, Radio, Lock, MessageCircle } from 'lucide-react'

export default function AdminOverviewTab({ overview, onReviewPharmacy }) {
  if (!overview) return null
  const { kpis, pending_pharmacies: pending, whatsapp_mode: waMode } = overview

  const cards = [
    { label: 'Users', value: kpis.users_total, sub: `${kpis.patients_count} Patients • ${kpis.pharmacists_count} Pharm.`, icon: Users, tone: 'bg-sky-50 text-sky-800' },
    { label: 'Pharmacies', value: kpis.pharmacies_total, sub: `${kpis.pharmacies_verified} Verified • ${kpis.pharmacies_on_garde} De Garde`, icon: Building2, tone: 'bg-teal-50 text-teal-800' },
    { label: 'Medications', value: kpis.medications_total, sub: 'Master Catalog', icon: Pill, tone: 'bg-indigo-50 text-indigo-800' },
    { label: 'Stock Pings', value: kpis.requests_total, sub: `${kpis.requests_open} Open`, icon: Radio, tone: 'bg-amber-50 text-amber-800' },
    { label: 'Active 2h Holds', value: kpis.reservations_held, sub: 'Click-and-Hold', icon: Lock, tone: 'bg-emerald-50 text-emerald-800' },
    { label: 'WhatsApp Logs', value: kpis.whatsapp_logs_total, sub: `Mode: ${waMode}`, icon: MessageCircle, tone: 'bg-green-50 text-green-800' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className={`inline-flex rounded-xl p-2 ${c.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="mt-3 text-2xl font-black text-slate-900">{c.value}</div>
              <div className="text-xs font-bold text-slate-700">{c.label}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{c.sub}</div>
            </div>
          )
        })}
      </div>

      {/* Pending ONPC Approvals Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Pending ONPC Pharmacy Verifications ({pending.length})
          </h2>
        </div>

        {pending.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">All registered pharmacies are verified.</p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {pending.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-600">
                    ONPC: <strong>{p.onpc_license_number}</strong> • {p.neighborhood}, {p.city} • {p.phone_number}
                    {p.email ? ` • ${p.email}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onReviewPharmacy(p)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Eye className="h-4 w-4" />
                  Review & Verify
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
