/**
 * Root React Router configuration for PharmaCM.
 *
 * Auth routes (SimpleJWT):
 *   /login          -> Sign in with phone + password (or 1-click demo accounts)
 *   /register       -> Register as Patient OR Register a Pharmacy
 *
 * Patient PWA routes:
 *   /               -> Live Pharmacie de Garde Map & Offline Directory
 *   /search         -> Smart FR/EN Medicine Search
 *   /broadcast      -> Prescription Broadcast ("Ping Nearby Pharmacies")
 *   /requests/:id   -> Live Stock Quote Tracker & 2-Hour Reservation Hold
 *
 * Pharmacy Portal route:
 *   /pharmacy       -> Pharmacy Dashboard (Live Pings, Garde Toggle, WhatsApp Console)
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import GardeMapPage from './pages/patient/GardeMapPage'
import MedicineSearchPage from './pages/patient/MedicineSearchPage'
import BroadcastPage from './pages/patient/BroadcastPage'
import RequestTrackerPage from './pages/patient/RequestTrackerPage'
import PharmacyDashboardPage from './pages/pharmacy/PharmacyDashboardPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-slate-50 text-slate-900">
            <Navbar />
            <main>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/" element={<GardeMapPage />} />
                <Route path="/search" element={<MedicineSearchPage />} />
                <Route path="/broadcast" element={<BroadcastPage />} />
                <Route path="/requests/:id" element={<RequestTrackerPage />} />
                <Route path="/pharmacy" element={<PharmacyDashboardPage />} />
                <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  )
}
