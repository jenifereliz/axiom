import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type { ThemeMode, UserPreferences } from '../types'
import {
  applyThemeToDocument,
  loadPreferences,
  resetPreferences,
  savePreferences,
} from '../services/settingsService'
import { PreferencesContext } from './contextObjects'

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences())

  useEffect(() => {
    applyThemeToDocument(preferences.theme)
  }, [preferences.theme])

  const effectiveTheme: 'light' | 'dark' =
    preferences.theme === 'system' ? getSystemTheme() : preferences.theme

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch }
      savePreferences(next)
      return next
    })
  }, [])

  const setTheme = useCallback((theme: ThemeMode) => {
    applyThemeToDocument(theme)
    setPreferences((prev) => {
      const next = { ...prev, theme }
      savePreferences(next)
      return next
    })
  }, [])

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => {
      const current = prev.theme === 'system' ? getSystemTheme() : prev.theme
      const nextTheme: ThemeMode = current === 'dark' ? 'light' : 'dark'
      const next = { ...prev, theme: nextTheme }
      savePreferences(next)
      return next
    })
  }, [])

  const resetAllPreferences = useCallback(() => {
    const defaults = resetPreferences()
    setPreferences(defaults)
  }, [])

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        updatePreferences,
        setTheme,
        toggleTheme,
        effectiveTheme,
        resetAllPreferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}
