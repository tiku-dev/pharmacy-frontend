/**
 * Responsive navigation bar for PharmaCM.
 * - Desktop: clean top bar with brand, page links, and FR/EN toggle.
 * - Mobile: sticky bottom tab bar for easy one-thumb use on Android phones.
 */

import { Link, useLocation } from 'react-router-dom'
import { MapPin, Search, Radio, Building2, Globe, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

export default function Navbar() {
  const { lang, toggleLanguage, t } = useLanguage()
  const { pathname } = useLocation()

  const navItems = [
    { to: '/', label: t('navMap'), icon: MapPin },
    { to: '/search', label: t('navSearch'), icon: Search },
    { to: '/broadcast', label: t('navBroadcast'), icon: Radio },
    { to: '/pharmacy', label: t('navPharmacy'), icon: Building2 },
  ]

  function isActive(path) {
    if (path === '/') return pathname === '/'
    return pathname.startsWith(path)
  }

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold leading-tight text-slate-900">
                {t('appName')}
              </div>
              <div className="hidden text-xs text-slate-500 sm:block">
                {t('tagline')}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    active
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Bilingual FR / EN Switcher */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            aria-label="Switch language"
          >
            <Globe className="h-3.5 w-3.5 text-teal-700" />
            <span>{lang === 'FR' ? 'FR → EN' : 'EN → FR'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                  active ? 'text-teal-700' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
