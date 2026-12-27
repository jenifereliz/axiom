import { useState, useCallback, type ReactNode } from 'react'
import type { AuthSession, LoginPayload, RegisterPayload, User } from '../types'
import {
  getOrSeedDemoSession,
  loginMock,
  logoutMock,
  registerMock,
  updateProfileMock,
} from '../services/authService'
import { AuthContext } from './contextObjects'

export function AuthProvider({ children }: { children: ReactNode }) {
  // Seed a demo session so all 6 pages are directly navigable during frontend development.
  // Users can still sign out to /login, sign in, or register a new mock account.
  const [session, setSession] = useState<AuthSession | null>(() => getOrSeedDemoSession())

  const login = useCallback(async (payload: LoginPayload) => {
    const next = await loginMock(payload)
    setSession(next)
    return next
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const next = await registerMock(payload)
    setSession(next)
    return next
  }, [])

  const logout = useCallback(() => {
    logoutMock()
    setSession(null)
  }, [])

  const updateProfile = useCallback(
    async (updates: Pick<User, 'name' | 'email' | 'organization' | 'title'>) => {
      if (!session) throw new Error('Not signed in.')
      const updated = await updateProfileMock(session.user, updates)
      setSession({ ...session, user: updated })
      return updated
    },
    [session],
  )

  const continueAsDemo = useCallback(() => {
    setSession(getOrSeedDemoSession())
  }, [])

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        login,
        register,
        logout,
        updateProfile,
        continueAsDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
