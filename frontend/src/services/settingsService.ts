import type { ThemeMode, UserPreferences } from '../types'
import { DEFAULT_PREFERENCES } from './mockData'

const PREFS_KEY = 'axiom_mock_preferences_v1'

export function applyThemeToDocument(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  if (theme === 'system') {
    delete document.documentElement.dataset.theme
  } else {
    document.documentElement.dataset.theme = theme
  }
}

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserPreferences>
      return {
        ...DEFAULT_PREFERENCES,
        ...parsed,
        notifications: {
          ...DEFAULT_PREFERENCES.notifications,
          ...parsed.notifications,
        },
        maskingPatterns: parsed.maskingPatterns ?? DEFAULT_PREFERENCES.maskingPatterns,
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PREFERENCES
}

export function savePreferences(prefs: UserPreferences): UserPreferences {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // ignore storage errors
  }
  applyThemeToDocument(prefs.theme)
  return prefs
}

export function resetPreferences(): UserPreferences {
  return savePreferences(DEFAULT_PREFERENCES)
}
