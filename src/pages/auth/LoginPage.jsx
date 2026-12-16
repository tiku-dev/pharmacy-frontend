/**
 * Login Page (`/login`) powered by Django SimpleJWT.
 *
 * Users sign in with their Cameroon phone number + password.
 * Also displays 1-click demo buttons for the seeded Patient and Pharmacist accounts.
 */

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, AlertCircle, UserCheck } from 'lucide-react'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

export default function LoginPage() {
  const { t } = useLanguage()
  const { login } = useAuth()
  const navigate = useNavigate()

  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [demoAccounts, setDemoAccounts] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getDemoAccounts().then(setDemoAccounts).catch(() => {})
  }, [])

  async function doLogin(phone, pass) {
    setError('')
    setSubmitting(true)
    try {
      const data = await login(phone, pass)
      if (data.user?.role === 'ADMIN') {
        navigate('/admin-dashboard')
      } else if (data.user?.role === 'PHARMACIST') {
        navigate('/pharmacy')
      } else {
        navigate('/')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    doLogin(phoneNumber, password)
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
            <LogIn className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t('loginTitle')}</h1>
            <p className="text-xs text-slate-500">{t('loginSubtitle')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">{t('phoneLabel')}</label>
            <input
              type="tel"
              required
              placeholder="+237690000001"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t('passwordLabel')}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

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
            {submitting ? '...' : t('loginBtn')}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          {t('noAccountYet')}{' '}
          <Link to="/register" className="font-bold text-teal-700 hover:underline">
            {t('createAccount')}
          </Link>
        </p>

        {/* Quick 1-click Demo Login buttons */}
        {demoAccounts.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="text-[11px] font-bold uppercase text-slate-400">
              {t('demoQuickLogin')}
            </div>
            <div className="mt-2 space-y-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => doLogin(acc.phone_number, acc.demo_password)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs transition hover:border-teal-400 hover:bg-teal-50/40"
                >
                  <div>
                    <div className="font-bold text-slate-800">{acc.full_name}</div>
                    <div className="text-[11px] text-slate-500">{acc.phone_number}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-teal-800 shadow-2xs">
                    <UserCheck className="h-3 w-3" />
                    {acc.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
