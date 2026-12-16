/**
 * Simulated Click-and-Hold Reservation Modal.
 *
 * No real payment gateway is called: the patient picks MTN MoMo or Orange Money,
 * enters ANY XAF amount (pre-filled with the quoted price, editable for testing),
 * and submits to immediately lock the medication for 2 hours.
 */

import { useState } from 'react'
import { X, Lock, Smartphone } from 'lucide-react'
import { api } from '../api/client'
import { useLanguage } from '../context/LanguageContext'

export default function ReservationModal({ stockResponse, defaultName, defaultPhone, onClose, onSuccess }) {
  const { t } = useLanguage()
  const [paymentMethod, setPaymentMethod] = useState('MTN_MOMO')
  const [amountXaf, setAmountXaf] = useState(String(stockResponse.quoted_price_xaf || 1000))
  const [patientName, setPatientName] = useState(defaultName || 'Patient')
  const [patientPhone, setPatientPhone] = useState(defaultPhone || '+237690000001')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const reservation = await api.createReservation({
        response_id: stockResponse.id,
        patient_name: patientName,
        patient_phone: patientPhone,
        payment_method: paymentMethod,
        entered_amount_xaf: Number(amountXaf),
      })
      onSuccess(reservation)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reservation-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="reservation-modal-title" className="text-lg font-bold text-slate-900">
              {t('modalTitle')}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{t('modalSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label={t('cancel')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pharmacy summary */}
        <div className="mt-4 rounded-xl bg-teal-50 p-3 text-sm">
          <div className="font-bold text-teal-900">{stockResponse.pharmacy_detail?.name}</div>
          <div className="text-xs text-teal-700">
            {stockResponse.pharmacy_detail?.neighborhood} — {stockResponse.quoted_price_xaf?.toLocaleString()} XAF
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Simulated Payment Provider */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t('paymentMethod')}
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('MTN_MOMO')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  paymentMethod === 'MTN_MOMO'
                    ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-200'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                MTN MoMo
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('ORANGE_MONEY')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  paymentMethod === 'ORANGE_MONEY'
                    ? 'border-orange-500 bg-orange-50 text-orange-900 ring-2 ring-orange-200'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                Orange Money
              </button>
            </div>
          </div>

          {/* Free-entry fake XAF amount */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t('amountLabel')}
            </label>
            <input
              type="number"
              min="1"
              required
              value={amountXaf}
              onChange={(e) => setAmountXaf(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          {/* Patient Name & Phone */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t('yourName')}</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">{t('yourPhone')}</label>
              <input
                type="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? '...' : t('confirmHoldBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
