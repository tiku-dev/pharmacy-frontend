/**
 * LanguageContext provides the active language ('FR' or 'EN') and a `t(key)`
 * helper function to every React component in the app.
 */

import { createContext, useContext, useState } from 'react'
import { translations } from '../i18n/translations'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('pharmacm_lang') || 'FR')

  function toggleLanguage() {
    const next = lang === 'FR' ? 'EN' : 'FR'
    setLang(next)
    localStorage.setItem('pharmacm_lang', next)
  }

  function t(key) {
    return translations[lang]?.[key] || translations.FR[key] || key
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  return useContext(LanguageContext)
}
