/**
 * Smart Medicine Search Page (FR / EN).
 *
 * Patients search by brand name (Doliprane, Coartem) or INN active ingredient
 * (Paracetamol, Artemether), see fair XAF reference prices, and can jump
 * straight into pinging nearby open pharmacies with 1 tap.
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Pill, Radio, FileText } from 'lucide-react'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import PharmacyCard from '../../components/PharmacyCard'

export default function MedicineSearchPage() {
  const { t } = useLanguage()
  const { location } = useAuth()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [medications, setMedications] = useState([])
  const [nearbyPharmacies, setNearbyPharmacies] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await api.searchMedications(query, location.lat, location.lng)
        setMedications(data.medications || [])
        setNearbyPharmacies(data.nearby_pharmacies || [])
      } catch {
        setMedications([])
      } finally {
        setLoading(false)
      }
    }, 200)

    return () => clearTimeout(timer)
  }, [query, location.lat, location.lng])

  function handlePingForMed(med) {
    // Navigate to Broadcast page with this medication pre-selected
    navigate(`/broadcast?med=${encodeURIComponent(med.brand_name)}`)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 md:pb-10">
      {/* Header & Search Box */}
      <div className="rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-800 p-6 text-white shadow-sm">
        <h1 className="text-xl font-bold sm:text-2xl">{t('searchTitle')}</h1>
        <p className="mt-1 text-sm text-teal-100">{t('searchSubtitle')}</p>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-xl bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
          />
        </div>
      </div>

      {/* Matching Medications */}
      <section className="space-y-3">
        {loading && medications.length === 0 ? (
          <p className="text-sm text-slate-500">Searching...</p>
        ) : medications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {t('noMedResults')}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {medications.map((med) => (
              <div
                key={med.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Pill className="h-4 w-4 shrink-0 text-teal-700" />
                      <h3 className="font-bold text-slate-900">{med.brand_name}</h3>
                    </div>
                    <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                      ~{med.reference_price_xaf.toLocaleString()} XAF
                    </span>
                  </div>

                  <p className="mt-1 text-xs font-medium text-slate-600">
                    DCI / INN: <span className="text-slate-800">{med.generic_name_inn}</span>
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                      {med.dosage_form} {med.strength ? `• ${med.strength}` : ''}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                        med.requires_prescription
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-teal-50 text-teal-800'
                      }`}
                    >
                      {med.requires_prescription && <FileText className="h-3 w-3" />}
                      {med.requires_prescription ? t('prescriptionReq') : t('otc')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handlePingForMed(med)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
                >
                  <Radio className="h-3.5 w-3.5" />
                  {t('pingPharmacies')}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Nearby Open Pharmacies */}
      {nearbyPharmacies.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="text-base font-bold text-slate-900">{t('nearbyOpenTitle')}</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {nearbyPharmacies.map((pharmacy) => (
              <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
