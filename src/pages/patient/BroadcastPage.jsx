/**
 * Prescription Broadcast Page ("Ping Nearby Pharmacies").
 *
 * Patients can type 1-5 medications and/or attach a photo of a handwritten
 * prescription. Submitting pings the 5-10 closest open verified pharmacies
 * on both their Web Dashboard and WhatsApp, then opens the live quote tracker.
 */

import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Trash2, Upload, Radio, AlertCircle } from 'lucide-react'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

export default function BroadcastPage() {
  const { t } = useLanguage()
  const { location } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const initialMed = searchParams.get('med')
  const [meds, setMeds] = useState(() =>
    initialMed ? [{ name: initialMed, quantity: 1 }] : []
  )
  const [medInput, setMedInput] = useState('')
  const [qtyInput, setQtyInput] = useState(1)
  const [prescriptionFile, setPrescriptionFile] = useState(null)
  const [radiusKm, setRadiusKm] = useState(8)
  const [patientName, setPatientName] = useState('Amina Njoya')
  const [patientPhone, setPatientPhone] = useState('+237690000001')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function handleAddMed() {
    const trimmed = medInput.trim()
    if (!trimmed || meds.length >= 5) return
    setMeds([...meds, { name: trimmed, quantity: Number(qtyInput) || 1 }])
    setMedInput('')
    setQtyInput(1)
  }

  function handleRemoveMed(index) {
    setMeds(meds.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // If the user typed a drug in the input box but forgot to click "Add", include it automatically
    const finalMeds = [...meds]
    if (medInput.trim()) {
      finalMeds.push({ name: medInput.trim(), quantity: Number(qtyInput) || 1 })
    }

    if (finalMeds.length === 0 && !prescriptionFile) {
      setError('Ajoutez au moins un médicament ou une photo d’ordonnance.')
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('requested_meds', JSON.stringify(finalMeds))
      formData.append('patient_name', patientName)
      formData.append('patient_phone', patientPhone)
      formData.append('notes', notes)
      formData.append('patient_lat', String(location.lat))
      formData.append('patient_lng', String(location.lng))
      formData.append('radius_km', String(radiusKm))
      if (prescriptionFile) {
        formData.append('prescription_image', prescriptionFile)
      }

      const created = await api.createStockRequest(formData)
      navigate(`/requests/${created.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 pb-24 md:pb-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
            <Radio className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t('broadcastTitle')}</h1>
            <p className="mt-1 text-xs text-slate-500">{t('broadcastSubtitle')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Medication List Builder */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t('addMedLabel')}
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={medInput}
                onChange={(e) => setMedInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddMed()
                  }
                }}
                placeholder={t('addMedPlaceholder')}
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <input
                type="number"
                min="1"
                max="20"
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                aria-label={t('qty')}
                className="w-16 rounded-xl border border-slate-300 px-2.5 py-2.5 text-center text-sm focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddMed}
                className="flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                {t('addBtn')}
              </button>
            </div>

            {meds.length > 0 && (
              <ul className="mt-3 space-y-2">
                {meds.map((item, idx) => (
                  <li
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl bg-teal-50 px-3.5 py-2 text-sm"
                  >
                    <span className="font-medium text-teal-950">
                      {item.name} <span className="text-xs text-teal-700">(x{item.quantity})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMed(idx)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label="Remove medication"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Optional Prescription Photo */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t('prescriptionPhoto')}
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-medium text-slate-600 transition hover:border-teal-500 hover:bg-teal-50/40">
              <Upload className="h-4 w-4 text-teal-700" />
              <span>{prescriptionFile ? prescriptionFile.name : 'PNG / JPG / PDF'}</span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => setPrescriptionFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {/* Radius Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{t('radiusLabel')}</span>
              <span className="text-teal-700">{radiusKm} km</span>
            </div>
            <input
              type="range"
              min="2"
              max="15"
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="mt-1.5 w-full accent-teal-700"
            />
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t('yourName')}</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t('yourPhone')}</label>
              <input
                type="tel"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('notesLabel')}</label>
            <textarea
              rows="2"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('notesPlaceholder')}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
          >
            <Radio className="h-4 w-4" />
            {submitting ? t('sending') : t('sendBroadcastBtn')}
          </button>
        </form>
      </div>
    </div>
  )
}
