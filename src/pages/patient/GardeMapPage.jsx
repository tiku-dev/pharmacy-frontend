/**
 * Live 'Pharmacie de Garde' Map & Directory (Patient Home Page).
 *
 * Features:
 * - Interactive OpenStreetMap + Leaflet map centered on Yaoundé.
 * - Color-coded pins: Emerald (De Garde 24h), Blue (Open), Gray (Closed).
 * - Automatic offline fallback: saves the on-duty list in localStorage so
 *   patients can still view pharmacies and call them with zero mobile data.
 */

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { LocateFixed, WifiOff, RefreshCw } from 'lucide-react'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { loadGardeCache, saveGardeCache } from '../../utils/offlineCache'
import PharmacyCard from '../../components/PharmacyCard'

const PIN_COLORS = {
  GARDE: { color: '#047857', fillColor: '#10b981' }, // Emerald green
  OPEN: { color: '#0369a1', fillColor: '#38bdf8' },  // Sky blue
  CLOSED: { color: '#475569', fillColor: '#94a3b8' }, // Slate gray
}

/** Small helper component that smoothly moves the Leaflet map when center changes. */
function RecenterMap({ lat, lng }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true })
  }, [lat, lng, map])
  return null
}

export default function GardeMapPage() {
  const { t } = useLanguage()
  const { location, setLocation } = useAuth()

  const [pharmacies, setPharmacies] = useState([])
  const [filter, setFilter] = useState('ALL') // ALL | GARDE | OPEN
  const [loading, setLoading] = useState(true)
  const [locating, setLocating] = useState(false)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const [cachedAt, setCachedAt] = useState(null)
  const [mapCenter, setMapCenter] = useState({ lat: location.lat, lng: location.lng })

  // Listen to browser online/offline transitions
  useEffect(() => {
    const goOnline = () => setIsOffline(false)
    const goOffline = () => setIsOffline(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  // Fetch pharmacies from API (and refresh offline Garde cache)
  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      try {
        const params = { lat: location.lat, lng: location.lng, verified_only: 'true' }
        if (filter === 'GARDE') params.on_garde = 'true'
        if (filter === 'OPEN') params.open_only = 'true'

        const list = await api.getPharmacies(params)
        if (!active) return
        setPharmacies(list)
        setIsOffline(false)

        // Quietly refresh the offline Garde cache in the background
        api
          .getGardeDirectory(location.lat, location.lng)
          .then((gardeData) => {
            saveGardeCache(gardeData)
            if (active) setCachedAt(gardeData.cached_at)
          })
          .catch(() => {})
      } catch {
        // Network failed -> fall back to cached Pharmacies de Garde
        const cached = loadGardeCache()
        if (active && cached) {
          setPharmacies(cached.pharmacies || [])
          setCachedAt(cached.cached_at)
          setIsOffline(true)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [filter, location.lat, location.lng])

  function handleLocateMe() {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'GPS',
        }
        setLocation(next)
        setMapCenter({ lat: next.lat, lng: next.lng })
        setLocating(false)
      },
      () => setLocating(false),
      { timeout: 8000 }
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-5 pb-24 md:pb-8">
      {/* Offline Banner */}
      {isOffline && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
          <WifiOff className="h-4 w-4 shrink-0" />
          <div>
            <div>{t('offlineBanner')}</div>
            {cachedAt && (
              <div className="text-[11px] text-amber-700">
                {t('cachedAt')}: {new Date(cachedAt).toLocaleString()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Filter Bar + GPS Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: t('all') },
            { id: 'GARDE', label: t('onGarde') },
            { id: 'OPEN', label: t('openNow') },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filter === btn.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <LocateFixed className="h-3.5 w-3.5 text-teal-700" />
          {locating ? t('locating') : t('useMyLocation')}
        </button>
      </div>

      {/* Main Split View: Map + List */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* OpenStreetMap + Leaflet Map */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
          <div className="h-[340px] w-full lg:h-[580px]">
            <MapContainer
              center={[mapCenter.lat, mapCenter.lng]}
              zoom={13}
              className="h-full w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap lat={mapCenter.lat} lng={mapCenter.lng} />

              {pharmacies.map((pharmacy) => {
                const style = PIN_COLORS[pharmacy.status_code] || PIN_COLORS.CLOSED
                return (
                  <CircleMarker
                    key={pharmacy.id}
                    center={[pharmacy.latitude, pharmacy.longitude]}
                    radius={pharmacy.status_code === 'GARDE' ? 10 : 8}
                    pathOptions={{
                      color: style.color,
                      fillColor: style.fillColor,
                      fillOpacity: 0.9,
                      weight: 2,
                    }}
                  >
                    <Popup>
                      <div className="space-y-1 text-xs">
                        <div className="font-bold text-slate-900">{pharmacy.name}</div>
                        <div className="text-slate-600">{pharmacy.address_landmark}</div>
                        <div className="font-semibold text-teal-700">{pharmacy.opening_hours}</div>
                        <div className="flex gap-2 pt-1">
                          <a
                            href={`tel:${pharmacy.phone_number}`}
                            className="font-semibold text-teal-700 underline"
                          >
                            {t('call')}
                          </a>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${pharmacy.latitude},${pharmacy.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-sky-700 underline"
                          >
                            {t('directions')}
                          </a>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                )
              })}
            </MapContainer>
          </div>

          {/* Map Legend */}
          <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 px-4 py-2.5 text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              {t('statusGarde')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-sky-400" />
              {t('statusOpen')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-400" />
              {t('statusClosed')}
            </span>
          </div>
        </div>

        {/* Pharmacy Cards List */}
        <div className="space-y-3 lg:col-span-5 lg:max-h-[620px] lg:overflow-y-auto lg:pr-1">
          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Loading...
            </div>
          ) : (
            pharmacies.map((pharmacy) => (
              <PharmacyCard
                key={pharmacy.id}
                pharmacy={pharmacy}
                onSelect={(p) => setMapCenter({ lat: p.latitude, lng: p.longitude })}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}
