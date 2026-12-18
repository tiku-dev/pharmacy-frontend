/**
 * Admin Pharmacies Tab: Search, 1-click ONPC verify, Garde/Open toggles, Add & Delete.
 */

import { useState } from 'react'
import { ShieldCheck, Trash2, Plus, Search, Eye } from 'lucide-react'
import { api } from '../../api/client'

export default function AdminPharmaciesTab({ pharmacies, onRefresh, onReviewPharmacy }) {
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    name: '',
    onpc_license_number: '',
    city: 'Yaoundé',
    neighborhood: '',
    address_landmark: '',
    phone_number: '+237677',
    whatsapp_number: '+237677',
    email: '',
    latitude: '3.8648',
    longitude: '11.5194',
  })
  const [error, setError] = useState('')

  const filtered = pharmacies.filter((p) => {
    const text = `${p.name} ${p.neighborhood} ${p.city} ${p.onpc_license_number} ${p.email || ''}`.toLowerCase()
    return text.includes(query.toLowerCase())
  })

  async function handlePatch(id, patch) {
    await api.admin.updatePharmacy(id, patch)
    onRefresh()
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete ${name}?`)) return
    await api.admin.deletePharmacy(id)
    onRefresh()
  }

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      await api.admin.createPharmacy({
        ...form,
        latitude: Number(form.latitude) || 3.8648,
        longitude: Number(form.longitude) || 11.5194,
        is_verified: true,
      })
      setShowAdd(false)
      setForm({ ...form, name: '', onpc_license_number: '', neighborhood: '', address_landmark: '', email: '' })
      onRefresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pharmacy, neighborhood, ONPC..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          Add Pharmacy
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
          <input required placeholder="Pharmacy Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input required placeholder="ONPC License (e.g. ONPC-CE-2026-01)" value={form.onpc_license_number} onChange={(e) => setForm({ ...form, onpc_license_number: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input required placeholder="Neighborhood" value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input required placeholder="Address Landmark" value={form.address_landmark} onChange={(e) => setForm({ ...form, address_landmark: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs sm:col-span-2" />
          <input required placeholder="Phone (+237...)" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value, whatsapp_number: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input type="email" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs sm:col-span-3" />
          {error && <div className="text-xs text-red-600 sm:col-span-3">{error}</div>}
          <div className="flex justify-end gap-2 sm:col-span-3">
            <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="rounded-lg bg-teal-700 px-4 py-1.5 text-xs font-bold text-white">Save Pharmacy</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Pharmacy</th>
              <th className="px-4 py-3">ONPC License</th>
              <th className="px-4 py-3">Status Controls</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{p.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {p.neighborhood}, {p.city} • {p.phone_number}
                    {p.email ? ` • ${p.email}` : ''}
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-slate-700">{p.onpc_license_number}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onReviewPharmacy(p)}
                      title="Review submitted details"
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        p.is_verified ? 'bg-teal-100 text-teal-800 hover:bg-teal-200' : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {p.is_verified ? 'Verified' : 'Pending (Review)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePatch(p.id, { is_on_garde: !p.is_on_garde })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        p.is_on_garde ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {p.is_on_garde ? 'De Garde ON' : 'De Garde OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePatch(p.id, { is_open: !p.is_open })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        p.is_open ? 'bg-sky-100 text-sky-800' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {p.is_open ? 'Open' : 'Closed'}
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onReviewPharmacy(p)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-teal-50 hover:text-teal-700"
                      aria-label="Review pharmacy details"
                      title="Review details"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete pharmacy"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
