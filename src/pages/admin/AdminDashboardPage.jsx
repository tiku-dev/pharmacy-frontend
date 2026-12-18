/**
 * Main Admin Dashboard (`/admin-dashboard`).
 *
 * Guarded so only users signed in with role === 'ADMIN' can manage:
 * - Overview KPIs & Pending ONPC Pharmacy Verifications
 * - Pharmacies CRUD & Garde controls
 * - Medications Catalog CRUD
 * - Users & Role management
 * - Stock Broadcasts & 2-Hour Reservations
 * - Global WhatsApp Cloud API logs
 */

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  Pill,
  Users,
  Activity,
  MessageCircle,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import AdminOverviewTab from './AdminOverviewTab'
import AdminPharmaciesTab from './AdminPharmaciesTab'
import AdminMedicationsTab from './AdminMedicationsTab'
import AdminUsersTab from './AdminUsersTab'
import AdminActivityTab from './AdminActivityTab'
import AdminWhatsAppTab from './AdminWhatsAppTab'
import PharmacyReviewModal from './PharmacyReviewModal'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pharmacies', label: 'Pharmacies', icon: Building2 },
  { id: 'medications', label: 'Medications', icon: Pill },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'activity', label: 'Requests & Holds', icon: Activity },
  { id: 'whatsapp', label: 'WhatsApp Logs', icon: MessageCircle },
]

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [activeTab, setActiveTab] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [pharmacies, setPharmacies] = useState([])
  const [medications, setMedications] = useState([])
  const [users, setUsers] = useState([])
  const [activity, setActivity] = useState(null)
  const [waData, setWaData] = useState(null)
  const [waDir, setWaDir] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reviewPharmacy, setReviewPharmacy] = useState(null)
  const [reviewLoading, setReviewLoading] = useState(false)

  const loadAll = useCallback(async () => {
    if (!isAdmin) return
    setLoading(true)
    setError('')
    try {
      const [ov, ph, md, us, ac, wa] = await Promise.all([
        api.admin.getOverview(),
        api.admin.getPharmacies(),
        api.admin.getMedications(),
        api.admin.getUsers(),
        api.admin.getActivity(),
        api.admin.getWhatsAppLogs(waDir),
      ])
      setOverview(ov)
      setPharmacies(ph)
      setMedications(md)
      setUsers(us)
      setActivity(ac)
      setWaData(wa)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [isAdmin, waDir])

  useEffect(() => {
    if (!isAdmin) return
    const timer = setTimeout(loadAll, 0)
    return () => clearTimeout(timer)
  }, [isAdmin, loadAll])

  async function handleOpenReview(pharmacy) {
    setReviewPharmacy(pharmacy)
    setReviewLoading(true)
    try {
      const fresh = await api.admin.getPharmacy(pharmacy.id)
      setReviewPharmacy(fresh)
    } catch {
      // Keep the passed-in pharmacy summary if refresh fails
    } finally {
      setReviewLoading(false)
    }
  }

  async function handleVerifyPharmacy(pharmacyId) {
    await api.admin.updatePharmacy(pharmacyId, { is_verified: true })
    setReviewPharmacy(null)
    loadAll()
  }

  async function handleRevokePharmacy(pharmacyId) {
    await api.admin.updatePharmacy(pharmacyId, { is_verified: false })
    setReviewPharmacy(null)
    loadAll()
  }

  async function handleDeletePharmacy(pharmacy) {
    if (!window.confirm(`Delete ${pharmacy.name}?`)) return
    await api.admin.deletePharmacy(pharmacy.id)
    setReviewPharmacy(null)
    loadAll()
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">Admin Access Required</h1>
          <p className="mt-1 text-xs text-slate-500">
            Please sign in with an Admin account (e.g. <strong>+237699999999</strong> /{' '}
            <strong>admin123</strong>) to manage pharmacies, medications, users, and logs.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
          >
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 pb-24 md:pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin Control Center</h1>
          <p className="text-xs text-slate-500">
            Manage ONPC pharmacy verification, Cameroonian drug catalog, users, broadcasts & WhatsApp.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Horizontal Tab Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</div>
      )}

      {/* Active Tab Content */}
      {activeTab === 'overview' && (
        <AdminOverviewTab overview={overview} onReviewPharmacy={handleOpenReview} />
      )}
      {activeTab === 'pharmacies' && (
        <AdminPharmaciesTab
          pharmacies={pharmacies}
          onRefresh={loadAll}
          onReviewPharmacy={handleOpenReview}
        />
      )}
      {activeTab === 'medications' && (
        <AdminMedicationsTab medications={medications} onRefresh={loadAll} />
      )}
      {activeTab === 'users' && (
        <AdminUsersTab users={users} currentUserId={user?.id} onRefresh={loadAll} />
      )}
      {activeTab === 'activity' && (
        <AdminActivityTab activity={activity} onRefresh={loadAll} />
      )}
      {activeTab === 'whatsapp' && (
        <AdminWhatsAppTab waData={waData} onFilterChange={setWaDir} />
      )}

      {/* Pharmacy Verification Review Modal */}
      {(reviewPharmacy || reviewLoading) && (
        <PharmacyReviewModal
          pharmacy={reviewPharmacy}
          loading={reviewLoading}
          onClose={() => {
            setReviewPharmacy(null)
            setReviewLoading(false)
          }}
          onVerify={handleVerifyPharmacy}
          onRevoke={handleRevokePharmacy}
          onDelete={handleDeletePharmacy}
        />
      )}
    </div>
  )
}
