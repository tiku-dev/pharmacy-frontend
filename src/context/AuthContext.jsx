/**
 * AuthContext manages SimpleJWT authentication (access + refresh tokens)
 * and keeps the user's GPS location (defaulting to Yaoundé Centre-Ville).
 */

import { createContext, useContext, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

// Default center: Yaoundé, Cameroon
const DEFAULT_LOCATION = { lat: 3.8648, lng: 11.5194, label: 'Yaoundé' }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pharmacm_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [location, setLocation] = useState(DEFAULT_LOCATION)

  function saveAuth(authPayload) {
    localStorage.setItem('pharmacm_token', authPayload.access)
    if (authPayload.refresh) {
      localStorage.setItem('pharmacm_refresh', authPayload.refresh)
    }
    localStorage.setItem('pharmacm_user', JSON.stringify(authPayload.user))
    setUser(authPayload.user)
    return authPayload
  }

  async function login(phoneNumber, password) {
    const data = await api.login(phoneNumber, password)
    return saveAuth(data)
  }

  async function registerUser(formFields) {
    const data = await api.registerUser(formFields)
    return saveAuth(data)
  }

  async function registerPharmacy(formFields) {
    const data = await api.registerPharmacy(formFields)
    return saveAuth(data)
  }

  function logout() {
    localStorage.removeItem('pharmacm_token')
    localStorage.removeItem('pharmacm_refresh')
    localStorage.removeItem('pharmacm_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        registerUser,
        registerPharmacy,
        logout,
        location,
        setLocation,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
