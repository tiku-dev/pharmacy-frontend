/**
 * Reusable card showing a single pharmacy's ONPC badge, live status,
 * distance, landmark, and one-tap Call / WhatsApp / Google Maps buttons.
 */

import { Phone, MessageCircle, Navigation, ShieldCheck, Clock, MapPin } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

export default function PharmacyCard({ pharmacy, onSelect }) {
  const { t } = useLanguage()

  const statusStyles = {
    GARDE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    OPEN: 'bg-sky-100 text-sky-800 border-sky-200',
    CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
  }

  const statusLabels = {
    GARDE: t('statusGarde'),
    OPEN: t('statusOpen'),
    CLOSED: t('statusClosed'),
  }

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${pharmacy.latitude},${pharmacy.longitude}`
  const waMessage = encodeURIComponent(
    `Bonjour ${pharmacy.name}, je vous contacte via PharmaCM pour vérifier la disponibilité d'un médicament.`
  )
  const whatsappUrl = pharmacy.whatsapp_link ? `${pharmacy.whatsapp_link}?text=${waMessage}` : ''

  return (
    <div
      onClick={() => onSelect && onSelect(pharmacy)}
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition ${
        onSelect ? 'cursor-pointer hover:border-teal-400 hover:shadow-md' : ''
      }`}
    >
      {/* Top row: Name + Status Pill */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">{pharmacy.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {pharmacy.is_verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t('verifiedBadge')} ({pharmacy.onpc_license_number})
              </span>
            )}
            {pharmacy.distance_km !== null && pharmacy.distance_km !== undefined && (
              <span className="font-semibold text-slate-700">{pharmacy.distance_km} km</span>
            )}
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
            statusStyles[pharmacy.status_code] || statusStyles.CLOSED
          }`}
        >
          {statusLabels[pharmacy.status_code] || t('statusClosed')}
        </span>
      </div>

      {/* Landmark & hours */}
      <div className="mt-3 space-y-1 text-xs text-slate-600">
        <p className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            <strong className="text-slate-700">{pharmacy.neighborhood}</strong> —{' '}
            {pharmacy.address_landmark}
          </span>
        </p>
        <p className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{pharmacy.opening_hours}</span>
        </p>
      </div>

      {/* Direct Action Buttons */}
      <div className="mt-4 grid grid-cols-3 gap-2" onClick={(e) => e.stopPropagation()}>
        <a
          href={`tel:${pharmacy.phone_number}`}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
        >
          <Phone className="h-3.5 w-3.5" />
          {t('call')}
        </a>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {t('whatsapp')}
          </a>
        ) : (
          <span />
        )}

        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <Navigation className="h-3.5 w-3.5" />
          {t('directions')}
        </a>
      </div>
    </div>
  )
}
