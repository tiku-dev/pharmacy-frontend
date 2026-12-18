/**
 * Registration Page (`/register`) with two clear tabs:
 * 1. Patient Account     -> POST /api/auth/register/
 * 2. Register a Pharmacy -> POST /api/auth/register-pharmacy/ (creates Pharmacist + Pharmacy + JWT)
 */

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { UserPlus, Building2, LocateFixed, AlertCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

export default function RegisterPage() {
  const { t, lang } = useLanguage()
  const { registerUser, registerPharmacy, location } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [mode, setMode] = useState(
    searchParams.get('type') === 'pharmacy' ? 'PHARMACY' : 'PATIENT'
  )

  // Shared user fields
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')

  // Pharmacy-only fields
  const [pharmacyName, setPharmacyName] = useState('')
  const [onpcLicense, setOnpcLicense] = useState('')
  const [city, setCity] = useState('Yaoundé')
  const [neighborhood, setNeighborhood] = useState('')
  const [landmark, setLandmark] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [pharmacyEmail, setPharmacyEmail] = useState('')
  const [openingHours, setOpeningHours] = useState('07:30 - 20:30')
  const [latitude, setLatitude] = useState(String(location.lat))
  const [longitude, setLongitude] = useState(String(location.lng))

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function handleUseMyLocation() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((pos) => {
      setLatitude(pos.coords.latitude.toFixed(5))
      setLongitude(pos.coords.longitude.toFixed(5))
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (mode === 'PATIENT') {
        await registerUser({
          full_name: fullName,
          phone_number: phoneNumber,
          password,
          role: 'PATIENT',
          language_pref: lang,
        })
        navigate('/')
      } else {
        await registerPharmacy({
          full_name: fullName,
          phone_number: phoneNumber,
          password,
          language_pref: lang,
          pharmacy_name: pharmacyName,
          onpc_license_number: onpcLicense,
          city,
          neighborhood,
          address_landmark: landmark,
          whatsapp_number: whatsappNumber || phoneNumber,
          email: pharmacyEmail,
          opening_hours: openingHours,
          latitude: Number(latitude) || 3.8648,
          longitude: Number(longitude) || 11.5194,
        })
        navigate('/pharmacy')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">{t('registerTitle')}</h1>

        {/* Patient vs Pharmacy Tab Switcher */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('PATIENT')
              setError('')
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'PATIENT'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            {t('tabPatient')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('PHARMACY')
              setError('')
            }}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'PHARMACY'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="h-4 w-4" />
            {t('tabPharmacy')}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Account Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t('fullNameLabel')}
              </label>
              <input
                type="text"
                required
                placeholder={mode === 'PHARMACY' ? 'Dr. Jean Mbarga' : 'Amina Njoya'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t('phoneLabel')}
              </label>
              <input
                type="tel"
                required
                placeholder="+237677000099"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t('passwordLabel')}
            </label>
            <input
              type="password"
              required
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          {/* Pharmacy-specific fields */}
          {mode === 'PHARMACY' && (
            <div className="space-y-4 border-t border-slate-100 pt-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t('pharmacyNameLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Pharmacie de l'Espoir"
                    value={pharmacyName}
                    onChange={(e) => setPharmacyName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t('onpcLicenseLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ONPC-CE-2026-0512"
                    value={onpcLicense}
                    onChange={(e) => setOnpcLicense(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t('cityLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t('neighborhoodLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Bastos / Melen / Biyem-Assi..."
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t('landmarkLabel')}
                </label>
                <input
                  type="text"
                  required
                  placeholder="Carrefour Melen, face CHU..."
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t('whatsappNumberLabel')}
                  </label>
                  <input
                    type="tel"
                    placeholder="+237677000099"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t('openingHoursLabel')}
                  </label>
                  <input
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t('pharmacyEmailLabel')}
                </label>
                <input
                  type="email"
                  required
                  placeholder="contact@pharmacie-espoir.cm"
                  value={pharmacyEmail}
                  onChange={(e) => setPharmacyEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              {/* GPS Coordinates */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">GPS (Lat / Lng)</span>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    {t('useMyLocation')}
                  </button>
                </div>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="any"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                  />
                  <input
                    type="number"
                    step="any"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white transition hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting
              ? '...'
              : mode === 'PATIENT'
                ? t('registerPatientBtn')
                : t('registerPharmacyBtn')}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" className="font-bold text-teal-700 hover:underline">
            {t('login')}
          </Link>
        </p>
      </div>
    </div>
  )
}
