/**
 * AuthContext manages optional JWT login and keeps the user's GPS location
 * (defaulting to Yaoundé Centre-Ville so the map always works immediately).
 */

import { createContext, useContext, useState } from 'react'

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
    localStorage.setItem('pharmacm_user', JSON.stringify(authPayload.user))
    setUser(authPayload.user)
  }

  function logout() {
    localStorage.removeItem('pharmacm_token')
    localStorage.removeItem('pharmacm_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, saveAuth, logout, location, setLocation }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
