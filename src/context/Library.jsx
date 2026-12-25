import { createContext, useContext, useEffect, useState } from 'react'
import { usePreference } from '../hooks/usePreference.js'
import { useAccount } from '../hooks/useAccount.js'
import azAccount from '../i18n/account/az.js'
import enAccount from '../i18n/account/en.js'
import ruAccount from '../i18n/account/ru.js'
import az from '../i18n/az.js'
import ru from '../i18n/ru.js'
import en from '../i18n/en.js'

const translations = {
  az: { ...az, account: azAccount },
  ru: { ...ru, account: ruAccount },
  en: { ...en, account: enAccount },
}
export const languages = { az: 'Azərbaycan', ru: 'Русский', en: 'English' }
const Library = createContext(null)

export function LibraryProvider({ children }) {
  const [lang, setLang] = usePreference('kadr.language', 'az', v => Object.hasOwn(translations, v))
  const [theme, setTheme] = usePreference('kadr.theme', 'dark', v => ['dark', 'light'].includes(v))
  const account = useAccount()
  const [selection, setSelection] = useState(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#0b0b0e' : '#f7f7f9'
  }, [lang, theme])

  const value = {
    t: translations[lang], lang, setLang, theme,
    toggleTheme: () => setTheme(theme === 'light' ? 'dark' : 'light'),
    ...account, selection,
    openMovie: (movie, play = false) => setSelection({ movie, play }),
    closeMovie: () => setSelection(null),
  }
  return <Library.Provider value={value}>{children}</Library.Provider>
}

export const useLibrary = () => useContext(Library)
