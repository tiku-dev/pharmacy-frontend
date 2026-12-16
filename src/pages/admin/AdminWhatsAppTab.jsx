/**
 * Admin WhatsApp Logs Tab: Global audit feed of all outbound & inbound WhatsApp messages.
 */

import { useState } from 'react'

export default function AdminWhatsAppTab({ waData, onFilterChange }) {
  const [direction, setDirection] = useState('')
  const logs = waData?.logs || []

  function selectDir(next) {
    setDirection(next)
    onFilterChange(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {[
            { id: '', label: 'All' },
            { id: 'OUTBOUND', label: 'Outbound' },
            { id: 'INBOUND', label: 'Inbound' },
          ].map((btn) => (
            <button
              key={btn.id || 'ALL'}
              type="button"
              onClick={() => selectDir(btn.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                direction === btn.id
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
          Cloud API Mode: {waData?.mode || 'SANDBOX'}
        </span>
      </div>

      <div className="space-y-2">
        {logs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
            No WhatsApp messages logged yet.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className={`rounded-2xl border p-4 text-xs ${
                log.direction === 'INBOUND'
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                <span>
                  {log.direction} • {log.delivery_status} • {log.pharmacy_name || log.phone_number}
                  {log.request_short_code ? ` • ${log.request_short_code}` : ''}
                </span>
                <span>{new Date(log.created_at).toLocaleString()}</span>
              </div>
              <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs text-slate-800">
                {log.message_body}
              </pre>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
