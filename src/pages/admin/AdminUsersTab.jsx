/**
 * Admin Users Tab: Search users, change role (PATIENT / PHARMACIST / ADMIN),
 * suspend/reactivate accounts, or delete users.
 */

import { useState } from 'react'
import { Search, Trash2 } from 'lucide-react'
import { api } from '../../api/client'

export default function AdminUsersTab({ users, currentUserId, onRefresh }) {
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  const filtered = users.filter((u) =>
    `${u.full_name} ${u.phone_number} ${u.role}`.toLowerCase().includes(query.toLowerCase())
  )

  async function handleUpdate(id, patch) {
    setError('')
    try {
      await api.admin.updateUser(id, patch)
      onRefresh()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(u) {
    if (!window.confirm(`Delete user ${u.full_name || u.phone_number}?`)) return
    setError('')
    try {
      await api.admin.deleteUser(u.id)
      onRefresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search user by name, phone, role..."
          className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => {
              const isSelf = u.id === currentUserId
              return (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">
                      {u.full_name || '—'} {isSelf && <span className="text-[10px] text-teal-700">(You)</span>}
                    </div>
                    <div className="text-[11px] text-slate-500">{u.phone_number} • {u.language_pref}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      disabled={isSelf}
                      onChange={(e) => handleUpdate(u.id, { role: e.target.value })}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold disabled:opacity-60"
                    >
                      <option value="PATIENT">PATIENT</option>
                      <option value="PHARMACIST">PHARMACIST</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => handleUpdate(u.id, { is_active: !u.is_active })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold disabled:opacity-60 ${
                        u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {u.is_active ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => handleDelete(u)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
