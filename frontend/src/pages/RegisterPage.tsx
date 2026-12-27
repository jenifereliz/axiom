import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Moon,
  Sun,
  User as UserIcon,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthBrandPanel } from '../components/AuthBrandPanel'
import { useAuth, usePreferences, useToast } from '../context/hooks'
import type { UserRole } from '../types'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const { effectiveTheme, toggleTheme } = usePreferences()
  const { pushToast } = useToast()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')
  const [role, setRole] = useState<UserRole>('owner')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [inviteToken, setInviteToken] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const session = await register({
        name,
        email,
        organization,
        role,
        password,
        inviteToken: inviteToken.trim() || undefined,
      })
      pushToast(`Welcome to Axiom, ${session.user.name}!`, 'success')
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-layout">
      <AuthBrandPanel />

      <main className="auth-form-panel">
        <button
          type="button"
          className="icon-btn auth-theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${effectiveTheme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${effectiveTheme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {effectiveTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="auth-card" style={{ maxWidth: 460 }}>
          <div>
            <h2 className="auth-title">Create your account</h2>
            <p className="auth-subtitle">
              Set up your Axiom workspace or join a shared audit vault with an invitation token.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <label className="field">
              <span className="field-label">Full name</span>
              <span className="input-with-icon">
                <span className="input-icon">
                  <UserIcon size={15} />
                </span>
                <input
                  type="text"
                  className="input"
                  autoComplete="name"
                  placeholder="Ananya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </span>
            </label>

            <label className="field">
              <span className="field-label">Work email</span>
              <span className="input-with-icon">
                <span className="input-icon">
                  <Mail size={15} />
                </span>
                <input
                  type="email"
                  className="input"
                  autoComplete="email"
                  placeholder="ananya@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </span>
            </label>

            <div className="settings-grid-2">
              <label className="field">
                <span className="field-label">Organization</span>
                <span className="input-with-icon">
                  <span className="input-icon">
                    <Building2 size={15} />
                  </span>
                  <input
                    type="text"
                    className="input"
                    placeholder="Acme Audit Co."
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />
                </span>
              </label>

              <label className="field">
                <span className="field-label">Account role</span>
                <select
                  className="select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="owner">Owner (Workspace lead)</option>
                  <option value="reviewer">Reviewer (Audit team)</option>
                  <option value="viewer">Viewer (External auditor)</option>
                </select>
              </label>
            </div>

            <div className="settings-grid-2">
              <label className="field">
                <span className="field-label">Password</span>
                <span className="input-with-icon">
                  <span className="input-icon">
                    <Lock size={15} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    autoComplete="new-password"
                    placeholder="Min. 8 chars"
                    style={{ paddingRight: 36 }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="input-action"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </span>
              </label>

              <label className="field">
                <span className="field-label">Confirm password</span>
                <span className="input-with-icon">
                  <span className="input-icon">
                    <Lock size={15} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </span>
              </label>
            </div>

            <label className="field">
              <span className="field-label">Invitation token (optional)</span>
              <span className="input-with-icon">
                <span className="input-icon">
                  <KeyRound size={15} />
                </span>
                <input
                  type="text"
                  className="input mono"
                  placeholder="Paste token to join an existing vault"
                  value={inviteToken}
                  onChange={(e) => setInviteToken(e.target.value)}
                />
              </span>
            </label>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-foot">
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
