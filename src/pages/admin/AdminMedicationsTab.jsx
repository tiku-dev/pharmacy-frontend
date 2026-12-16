/**
 * Admin Medications Tab: Full CRUD for the master Cameroonian drug catalog.
 */

import { useState } from 'react'
import { Plus, Trash2, Search, Check } from 'lucide-react'
import { api } from '../../api/client'

export default function AdminMedicationsTab({ medications, onRefresh }) {
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [priceEdits, setPriceEdits] = useState({})
  const [form, setForm] = useState({
    brand_name: '',
    generic_name_inn: '',
    dosage_form: 'Tablet',
    strength: '',
    category: '',
    reference_price_xaf: '1500',
    requires_prescription: false,
  })

  const filtered = medications.filter((m) =>
    `${m.brand_name} ${m.generic_name_inn} ${m.category}`.toLowerCase().includes(query.toLowerCase())
  )

  async function handleCreate(e) {
    e.preventDefault()
    await api.admin.createMedication({
      ...form,
      reference_price_xaf: Number(form.reference_price_xaf) || 0,
    })
    setShowAdd(false)
    setForm({ brand_name: '', generic_name_inn: '', dosage_form: 'Tablet', strength: '', category: '', reference_price_xaf: '1500', requires_prescription: false })
    onRefresh()
  }

  async function handleSavePrice(med) {
    const nextPrice = Number(priceEdits[med.id])
    if (!nextPrice) return
    await api.admin.updateMedication(med.id, { reference_price_xaf: nextPrice })
    onRefresh()
  }

  async function handleToggleRx(med) {
    await api.admin.updateMedication(med.id, { requires_prescription: !med.requires_prescription })
    onRefresh()
  }

  async function handleDelete(med) {
    if (!window.confirm(`Delete ${med.brand_name}?`)) return
    await api.admin.deleteMedication(med.id)
    onRefresh()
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
            placeholder="Search brand name, INN, category..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          Add Medication
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
          <input required placeholder="Brand Name (e.g. Coartem)" value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input required placeholder="INN / Generic Name" value={form.generic_name_inn} onChange={(e) => setForm({ ...form, generic_name_inn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input required type="number" min="50" placeholder="Ref. Price (XAF)" value={form.reference_price_xaf} onChange={(e) => setForm({ ...form, reference_price_xaf: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input placeholder="Dosage Form (Tablet, Syrup...)" value={form.dosage_form} onChange={(e) => setForm({ ...form, dosage_form: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input type="checkbox" checked={form.requires_prescription} onChange={(e) => setForm({ ...form, requires_prescription: e.target.checked })} />
            Prescription Required
          </label>
          <div className="flex justify-end gap-2 sm:col-span-3">
            <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="rounded-lg bg-teal-700 px-4 py-1.5 text-xs font-bold text-white">Save Drug</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Medication</th>
              <th className="px-4 py-3">Form / Category</th>
              <th className="px-4 py-3">Ref. Price (XAF)</th>
              <th className="px-4 py-3">Rx</th>
              <th className="px-4 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{m.brand_name}</div>
                  <div className="text-[11px] text-slate-500">{m.generic_name_inn}</div>
                </td>
                <td className="px-4 py-3 text-slate-600">{m.dosage_form} • {m.category || '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold"
                      value={priceEdits[m.id] ?? m.reference_price_xaf}
                      onChange={(e) => setPriceEdits({ ...priceEdits, [m.id]: e.target.value })}
                    />
                    {priceEdits[m.id] !== undefined && Number(priceEdits[m.id]) !== m.reference_price_xaf && (
                      <button
                        type="button"
                        onClick={() => handleSavePrice(m)}
                        className="rounded-lg bg-teal-700 p-1 text-white"
                        aria-label="Save price"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleToggleRx(m)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      m.requires_prescription ? 'bg-amber-100 text-amber-800' : 'bg-teal-50 text-teal-800'
                    }`}
                  >
                    {m.requires_prescription ? 'Rx' : 'OTC'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(m)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete medication"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
