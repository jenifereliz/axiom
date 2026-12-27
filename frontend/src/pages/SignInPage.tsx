import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, Moon, Sun } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthBrandPanel } from '../components/AuthBrandPanel'
import { useAuth, usePreferences, useToast } from '../context/hooks'

export function SignInPage() {
  const navigate = useNavigate()
  const { login, continueAsDemo } = useAuth()
  const { effectiveTheme, toggleTheme } = usePreferences()
  const { pushToast } = useToast()

  const [email, setEmail] = useState('priya.nair@axiomvault.io')
  const [password, setPassword] = useState('demo-vault-2026')
  const [showPassword, setShowPassword] = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  const [inviteToken, setInviteToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const session = await login({
        email,
        password,
        inviteToken: inviteToken.trim() || undefined,
      })
      pushToast(`Signed in as ${session.user.name}.`, 'success')
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  function handleDemo() {
    continueAsDemo()
    pushToast('Entered demo workspace as Priya Nair (Owner).', 'info')
    navigate('/')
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

        <div className="auth-card">
          <div>
            <h2 className="auth-title">Sign in to Axiom</h2>
            <p className="auth-subtitle">
              Access your verified documents, audits, and encrypted workspace vault.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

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
                  placeholder="name@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </span>
            </label>

            <label className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="field-label">Password</span>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 0,
                    padding: 0,
                    fontSize: 12,
                    color: 'var(--accent)',
                  }}
                  onClick={() => pushToast('Password reset will connect to FastAPI auth later.', 'info')}
                >
                  Forgot password?
                </button>
              </div>
              <span className="input-with-icon">
                <span className="input-icon">
                  <Lock size={15} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  style={{ paddingRight: 36 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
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

            {showInvite ? (
              <label className="field">
                <span className="field-label">Workspace invitation token (optional)</span>
                <span className="input-with-icon">
                  <span className="input-icon">
                    <KeyRound size={15} />
                  </span>
                  <input
                    type="text"
                    className="input mono"
                    placeholder="ax_inv_..."
                    value={inviteToken}
                    onChange={(e) => setInviteToken(e.target.value)}
                  />
                </span>
              </label>
            ) : (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
                onClick={() => setShowInvite(true)}
              >
                <KeyRound size={13} />
                Joining with an invitation token?
              </button>
            )}

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <button type="button" className="btn btn-secondary" onClick={handleDemo}>
            Continue as demo owner (Priya Nair)
          </button>

          <p className="auth-foot">
            New to Axiom?{' '}
            <Link to="/register" style={{ fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
