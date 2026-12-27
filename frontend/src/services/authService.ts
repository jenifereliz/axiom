import type { AuthSession, LoginPayload, RegisterPayload, User } from '../types'
import { DEMO_USER, INITIAL_USERS } from './mockData'

const SESSION_KEY = 'axiom_mock_session_v1'
const USERS_KEY = 'axiom_mock_users_v1'

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function loadUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) return JSON.parse(raw) as User[]
  } catch {
    // ignore storage errors
  }
  return INITIAL_USERS
}

function saveUsers(users: User[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // ignore storage errors
  }
}

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) return JSON.parse(raw) as AuthSession
  } catch {
    // ignore storage errors
  }
  return null
}

export function getOrSeedDemoSession(): AuthSession {
  const existing = getStoredSession()
  if (existing) return existing
  const seeded: AuthSession = {
    user: DEMO_USER,
    token: 'mock-jwt-demo-priya',
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    isDemo: true,
  }
  saveSession(seeded)
  return seeded
}

function saveSession(session: AuthSession) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // ignore storage errors
  }
}

export async function loginMock(payload: LoginPayload): Promise<AuthSession> {
  await delay(450)
  const email = payload.email.trim().toLowerCase()
  if (!email || !payload.password) {
    throw new Error('Please enter both your email and password.')
  }

  const users = loadUsers()
  const matched = users.find((u) => u.email.toLowerCase() === email)

  const user: User =
    matched ?? {
      id: `usr-${Date.now()}`,
      name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
      role: payload.inviteToken ? 'reviewer' : 'owner',
      organization: 'Veritas Audit Group',
      title: payload.inviteToken ? 'Invited Collaborator' : 'Workspace Analyst',
      avatarColor: '#3b5bdb',
      createdAt: new Date().toISOString(),
    }

  const session: AuthSession = {
    user,
    token: `mock-jwt-${Date.now()}`,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    isDemo: matched?.id === DEMO_USER.id,
  }
  saveSession(session)
  return session
}

export async function registerMock(payload: RegisterPayload): Promise<AuthSession> {
  await delay(550)
  const email = payload.email.trim().toLowerCase()
  if (!payload.name.trim()) throw new Error('Full name is required.')
  if (!email.includes('@')) throw new Error('Enter a valid email address.')
  if (payload.password.length < 8) throw new Error('Password must be at least 8 characters.')

  const users = loadUsers()
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists.')
  }

  const colors = ['#3b5bdb', '#0f9d58', '#d97706', '#6366f1', '#0284c7']
  const newUser: User = {
    id: `usr-${Date.now()}`,
    name: payload.name.trim(),
    email,
    role: payload.role ?? (payload.inviteToken ? 'reviewer' : 'owner'),
    organization: payload.organization?.trim() || 'Independent Workspace',
    title: payload.role === 'viewer' ? 'Auditor / Viewer' : 'Verification Analyst',
    avatarColor: colors[users.length % colors.length],
    createdAt: new Date().toISOString(),
  }

  saveUsers([...users, newUser])

  const session: AuthSession = {
    user: newUser,
    token: `mock-jwt-${Date.now()}`,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    isDemo: false,
  }
  saveSession(session)
  return session
}

export async function updateProfileMock(
  current: User,
  updates: Pick<User, 'name' | 'email' | 'organization' | 'title'>,
): Promise<User> {
  await delay(300)
  const updated: User = {
    ...current,
    name: updates.name.trim() || current.name,
    email: updates.email.trim().toLowerCase() || current.email,
    organization: updates.organization.trim(),
    title: updates.title.trim(),
  }
  const users = loadUsers().map((u) => (u.id === current.id ? updated : u))
  saveUsers(users)

  const session = getStoredSession()
  if (session) {
    saveSession({ ...session, user: updated })
  }
  return updated
}

export async function changePasswordMock(
  currentPassword: string,
  newPassword: string,
): Promise<{ success: boolean; message: string }> {
  await delay(400)
  if (!currentPassword) {
    throw new Error('Current password is required.')
  }
  if (newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters long.')
  }
  if (currentPassword === newPassword) {
    throw new Error('New password must be different from the current password.')
  }
  return {
    success: true,
    message: 'Password updated successfully (mock mode — Argon2 hashing runs on FastAPI later).',
  }
}

export function logoutMock() {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore storage errors
  }
}
