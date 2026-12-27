import { createContext } from 'react'
import type { AuthSession, LoginPayload, RegisterPayload, ThemeMode, User, UserPreferences } from '../types'

export interface AuthContextValue {
  session: AuthSession | null
  user: User | null
  login: (payload: LoginPayload) => Promise<AuthSession>
  register: (payload: RegisterPayload) => Promise<AuthSession>
  logout: () => void
  updateProfile: (updates: Pick<User, 'name' | 'email' | 'organization' | 'title'>) => Promise<User>
  continueAsDemo: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export interface PreferencesContextValue {
  preferences: UserPreferences
  updatePreferences: (patch: Partial<UserPreferences>) => void
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  effectiveTheme: 'light' | 'dark'
  resetAllPreferences: () => void
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export type ToastTone = 'info' | 'success' | 'warning' | 'error'

export interface ToastItem {
  id: string
  message: string
  tone: ToastTone
}

export interface ToastContextValue {
  toasts: ToastItem[]
  pushToast: (message: string, tone?: ToastTone) => void
  dismissToast: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
