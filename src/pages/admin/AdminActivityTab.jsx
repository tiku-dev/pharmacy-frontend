/**
 * Admin Activity Tab: Monitor Stock Broadcasts and 2-Hour Reservations
 * with 1-click status updates (PICKED_UP, EXPIRED, etc.).
 */

import { Trash2 } from 'lucide-react'
import { api } from '../../api/client'

export default function AdminActivityTab({ activity, onRefresh }) {
  const requests = activity?.requests || []
  const reservations = activity?.reservations || []

  async function handleRequestStatus(id, status) {
    await api.admin.updateRequest(id, { status })
    onRefresh()
  }

  async function handleDeleteRequest(id) {
    if (!window.confirm('Delete this stock request?')) return
    await api.admin.deleteRequest(id)
    onRefresh()
  }

  async function handleReservationStatus(id, status) {
    await api.admin.updateReservation(id, { status })
    onRefresh()
  }

  return (
    <div className="space-y-6">
      {/* 2-Hour Reservations */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-slate-900">
          2-Hour Click-and-Hold Reservations ({reservations.length})
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Pickup Code</th>
                <th className="px-4 py-3">Pharmacy & Meds</th>
                <th className="px-4 py-3">Amount (XAF)</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-center text-slate-400">
                    No reservations yet.
                  </td>
                </tr>
              ) : (
                reservations.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-black text-teal-800">{r.pickup_code}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{r.pharmacy_name}</div>
                      <div className="text-[11px] text-slate-500">
                        {r.meds_summary} • {r.patient_name} ({r.patient_phone})
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800">
                      {r.entered_amount_xaf.toLocaleString()} XAF ({r.payment_method})
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={r.status}
                        onChange={(e) => handleReservationStatus(r.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="HELD">HELD</option>
                        <option value="PICKED_UP">PICKED_UP</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stock Broadcast Requests */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-slate-900">
          Patient Stock Broadcasts ({requests.length})
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Patient & Medications</th>
                <th className="px-4 py-3">Responses</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-slate-400">
                    No stock broadcasts yet.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id}>
                    <td className="px-4 py-3 font-mono font-bold text-slate-800">{req.short_code}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{req.meds_summary}</div>
                      <div className="text-[11px] text-slate-500">
                        {req.patient_name} ({req.patient_phone || '—'})
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {req.responses?.length || 0} / {req.pinged_pharmacies_detail?.length || 0} pinged
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={req.status}
                        onChange={(e) => handleRequestStatus(req.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="MATCHED">MATCHED</option>
                        <option value="RESERVED">RESERVED</option>
                        <option value="EXPIRED">EXPIRED</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteRequest(req.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete request"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
