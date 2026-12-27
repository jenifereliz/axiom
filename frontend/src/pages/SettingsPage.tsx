import { useState, type FormEvent } from 'react'
import {
  Bell,
  Check,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  Shield,
  SlidersHorizontal,
  Sun,
  User as UserIcon,
} from 'lucide-react'
import { RoleBadge } from '../components/RoleBadge'
import { useAuth, usePreferences, useToast } from '../context/hooks'
import { changePasswordMock } from '../services/authService'
import type { CurrencyCode, DistanceUnit, ThemeMode, UserPreferences, WeightUnit } from '../types'

type SettingsTab = 'profile' | 'preferences' | 'verification' | 'notifications'

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function SettingsPage() {
  const { user, updateProfile } = useAuth()
  const { preferences, updatePreferences, setTheme, resetAllPreferences } = usePreferences()
  const { pushToast } = useToast()

  const [tab, setTab] = useState<SettingsTab>('profile')

  // Profile form state
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [organization, setOrganization] = useState(user?.organization ?? '')
  const [title, setTitle] = useState(user?.title ?? '')
  const [savingProfile, setSavingProfile] = useState(false)

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    setSavingProfile(true)
    try {
      await updateProfile({ name, email, organization, title })
      pushToast('Profile updated.', 'success')
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update profile.', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      pushToast('New passwords do not match.', 'error')
      return
    }
    setSavingPassword(true)
    try {
      const res = await changePasswordMock(currentPassword, newPassword)
      pushToast(res.message, 'success')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not update password.', 'error')
    } finally {
      setSavingPassword(false)
    }
  }

  function toggleMaskingPattern(id: string) {
    const next = preferences.maskingPatterns.map((p) =>
      p.id === id ? { ...p, enabled: !p.enabled } : p,
    )
    updatePreferences({ maskingPatterns: next })
  }

  function toggleNotification(key: keyof UserPreferences['notifications']) {
    updatePreferences({
      notifications: {
        ...preferences.notifications,
        [key]: !preferences.notifications[key],
      },
    })
  }

  const themeOptions: { mode: ThemeMode; label: string; desc: string; Icon: typeof Sun }[] = [
    { mode: 'light', label: 'Light', desc: 'Crisp high-contrast day view', Icon: Sun },
    { mode: 'dark', label: 'Dark', desc: 'Low-glare night mode', Icon: Moon },
    { mode: 'system', label: 'System', desc: 'Match OS appearance', Icon: Monitor },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-description">
            Configure your profile, security credentials, currency, measurement units, theme, and verification defaults.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              resetAllPreferences()
              pushToast('Preferences reset to defaults.', 'info')
            }}
          >
            <RotateCcw size={14} />
            Reset defaults
          </button>
        </div>
      </div>

      <div className="settings-layout">
        <nav className="settings-tabs" aria-label="Settings sections">
          <button
            type="button"
            className={`settings-tab ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <UserIcon size={16} />
            Profile &amp; Password
          </button>
          <button
            type="button"
            className={`settings-tab ${tab === 'preferences' ? 'active' : ''}`}
            onClick={() => setTab('preferences')}
          >
            <SlidersHorizontal size={16} />
            Display, Currency &amp; Units
          </button>
          <button
            type="button"
            className={`settings-tab ${tab === 'verification' ? 'active' : ''}`}
            onClick={() => setTab('verification')}
          >
            <Shield size={16} />
            Trust &amp; Masking
          </button>
          <button
            type="button"
            className={`settings-tab ${tab === 'notifications' ? 'active' : ''}`}
            onClick={() => setTab('notifications')}
          >
            <Bell size={16} />
            Notifications
          </button>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* PROFILE & PASSWORD */}
          {tab === 'profile' && (
            <>
              <section className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Profile</h2>
                    <p className="card-subtitle">Manage your identity shown across audits, comments, and logs.</p>
                  </div>
                  {user && <RoleBadge role={user.role} />}
                </div>
                <form className="card-body" onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span className="avatar avatar-lg" style={{ background: user?.avatarColor ?? 'var(--accent)' }}>
                      {getInitials(name || user?.name || 'User')}
                    </span>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{name || user?.name}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        {user?.email} · Role assigned by workspace policy
                      </div>
                    </div>
                  </div>

                  <div className="settings-grid-2">
                    <label className="field">
                      <span className="field-label">Full name</span>
                      <input
                        type="text"
                        className="input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Email address</span>
                      <input
                        type="email"
                        className="input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Organization</span>
                      <input
                        type="text"
                        className="input"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Job title</span>
                      <input
                        type="text"
                        className="input"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </label>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                      <Save size={15} />
                      {savingProfile ? 'Saving...' : 'Save profile'}
                    </button>
                  </div>
                </form>
              </section>

              <section className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Change password</h2>
                    <p className="card-subtitle">Uses Argon2 password hashing once connected to the FastAPI backend.</p>
                  </div>
                </div>
                <form className="card-body" onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <label className="field" style={{ maxWidth: 360 }}>
                    <span className="field-label">Current password</span>
                    <input
                      type="password"
                      className="input"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </label>
                  <div className="settings-grid-2">
                    <label className="field">
                      <span className="field-label">New password</span>
                      <input
                        type="password"
                        className="input"
                        autoComplete="new-password"
                        minLength={8}
                        placeholder="Minimum 8 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Confirm new password</span>
                      <input
                        type="password"
                        className="input"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </label>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                      {savingPassword ? 'Updating...' : 'Update password'}
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}

          {/* DISPLAY, CURRENCY & UNITS */}
          {tab === 'preferences' && (
            <>
              <section className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Appearance</h2>
                    <p className="card-subtitle">
                      Overrides <code className="mono">document.documentElement.dataset.theme</code> immediately.
                    </p>
                  </div>
                  <span className="badge badge-accent">
                    Active: {preferences.theme}
                  </span>
                </div>
                <div className="card-body">
                  <div className="theme-picker">
                    {themeOptions.map(({ mode, label, desc, Icon }) => {
                      const active = preferences.theme === mode
                      return (
                        <button
                          key={mode}
                          type="button"
                          className={`theme-option ${active ? 'active' : ''}`}
                          onClick={() => {
                            setTheme(mode)
                            pushToast(`Theme set to ${label.toLowerCase()}.`, 'success')
                          }}
                        >
                          <div className="theme-preview" aria-hidden="true">
                            {mode === 'light' && (
                              <>
                                <div style={{ width: '28%', background: '#e2e8f0' }} />
                                <div style={{ flex: 1, background: '#ffffff' }} />
                              </>
                            )}
                            {mode === 'dark' && (
                              <>
                                <div style={{ width: '28%', background: '#0e131d' }} />
                                <div style={{ flex: 1, background: '#192130' }} />
                              </>
                            )}
                            {mode === 'system' && (
                              <>
                                <div style={{ width: '50%', background: '#f4f6f9' }} />
                                <div style={{ width: '50%', background: '#121824' }} />
                              </>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13.5, color: 'var(--text-primary)' }}>
                              <Icon size={15} />
                              {label}
                            </span>
                            {active && <Check size={15} color="var(--accent)" />}
                          </div>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{desc}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </section>

              <section className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Currency &amp; measurement units</h2>
                    <p className="card-subtitle">Default formatting applied during dataset standardization and exports.</p>
                  </div>
                </div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="settings-grid-2">
                    <label className="field">
                      <span className="field-label">Default currency</span>
                      <select
                        className="select"
                        value={preferences.currency}
                        onChange={(e) => {
                          updatePreferences({ currency: e.target.value as CurrencyCode })
                          pushToast(`Default currency set to ${e.target.value}.`, 'success')
                        }}
                      >
                        <option value="INR">INR (₹) — Indian Rupee</option>
                        <option value="USD">USD ($) — US Dollar</option>
                        <option value="EUR">EUR (€) — Euro</option>
                        <option value="GBP">GBP (£) — British Pound</option>
                        <option value="JPY">JPY (¥) — Japanese Yen</option>
                      </select>
                    </label>

                    <label className="field">
                      <span className="field-label">Date format</span>
                      <select
                        className="select"
                        value={preferences.dateFormat}
                        onChange={(e) => {
                          updatePreferences({
                            dateFormat: e.target.value as UserPreferences['dateFormat'],
                          })
                          pushToast('Date format updated.', 'success')
                        }}
                      >
                        <option value="DD/MM/YYYY">DD/MM/YYYY (27/12/2026)</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY (12/27/2026)</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-27)</option>
                      </select>
                    </label>
                  </div>

                  <div className="settings-grid-2">
                    <div className="field">
                      <span className="field-label">Distance unit</span>
                      <div className="segmented" style={{ alignSelf: 'flex-start' }}>
                        {(['km', 'm'] as DistanceUnit[]).map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            className={`seg-btn ${preferences.distanceUnit === unit ? 'active' : ''}`}
                            onClick={() => {
                              updatePreferences({ distanceUnit: unit })
                              pushToast(`Distance unit set to ${unit}.`, 'success')
                            }}
                          >
                            {unit === 'km' ? 'Kilometers (km)' : 'Meters (m)'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field">
                      <span className="field-label">Weight unit</span>
                      <div className="segmented" style={{ alignSelf: 'flex-start' }}>
                        {(['kg', 'lbs'] as WeightUnit[]).map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            className={`seg-btn ${preferences.weightUnit === unit ? 'active' : ''}`}
                            onClick={() => {
                              updatePreferences({ weightUnit: unit })
                              pushToast(`Weight unit set to ${unit}.`, 'success')
                            }}
                          >
                            {unit === 'kg' ? 'Kilograms (kg)' : 'Pounds (lbs)'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* TRUST & MASKING */}
          {tab === 'verification' && (
            <>
              <section className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Verification thresholds</h2>
                    <p className="card-subtitle">Controls cell trust color bands and automatic rule tolerance.</p>
                  </div>
                </div>
                <div className="card-body">
                  <div className="settings-grid-2">
                    <label className="field">
                      <span className="field-label">High trust threshold ({preferences.trustThresholdHigh}%)</span>
                      <input
                        type="range"
                        min={75}
                        max={99}
                        value={preferences.trustThresholdHigh}
                        onChange={(e) => updatePreferences({ trustThresholdHigh: Number(e.target.value) })}
                      />
                      <span className="field-hint">Cells at or above this score appear green (verified).</span>
                    </label>

                    <label className="field">
                      <span className="field-label">Warning threshold ({preferences.trustThresholdWarn}%)</span>
                      <input
                        type="range"
                        min={40}
                        max={85}
                        value={preferences.trustThresholdWarn}
                        onChange={(e) => updatePreferences({ trustThresholdWarn: Number(e.target.value) })}
                      />
                      <span className="field-hint">Scores below this threshold are highlighted for urgent review.</span>
                    </label>
                  </div>

                  <label className="field" style={{ marginTop: 16, maxWidth: 260 }}>
                    <span className="field-label">Arithmetic rule tolerance (%)</span>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={10}
                      className="input mono"
                      value={preferences.ruleTolerancePercent}
                      onChange={(e) => updatePreferences({ ruleTolerancePercent: Number(e.target.value) })}
                    />
                  </label>
                </div>
              </section>

              <section className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Sensitive field masking patterns</h2>
                    <p className="card-subtitle">Auto-mask matched fields when documents are shared in the Vault.</p>
                  </div>
                  <label className="switch" aria-label="Auto-mask sensitive fields">
                    <input
                      type="checkbox"
                      checked={preferences.autoMaskSensitive}
                      onChange={(e) => updatePreferences({ autoMaskSensitive: e.target.checked })}
                    />
                    <span className="switch-slider" />
                  </label>
                </div>
                <div className="card-body">
                  {preferences.maskingPatterns.map((p) => (
                    <div key={p.id} className="pref-row">
                      <div>
                        <div className="pref-title">{p.label}</div>
                        <div className="pref-desc mono">{p.pattern}</div>
                      </div>
                      <label className="switch" aria-label={`Toggle masking for ${p.label}`}>
                        <input
                          type="checkbox"
                          checked={p.enabled}
                          disabled={!preferences.autoMaskSensitive}
                          onChange={() => toggleMaskingPattern(p.id)}
                        />
                        <span className="switch-slider" />
                      </label>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* NOTIFICATIONS */}
          {tab === 'notifications' && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Notification preferences</h2>
                  <p className="card-subtitle">Choose which verification and vault security events notify you.</p>
                </div>
              </div>
              <div className="card-body">
                {(
                  [
                    ['flaggedCells', 'Flagged cells requiring review', 'Notify when arithmetic or OCR checks find low-trust values.'],
                    ['forensicAlerts', 'Authenticity forensic alerts', 'Alert on second PDF revisions, font mismatches, or copy-move stamps.'],
                    ['sharedAccessChanges', 'Access & sharing changes', 'Notify when collaborators are added, removed, or links expire.'],
                    ['correctionApprovals', 'Correction suggestions & approvals', 'Alert when reviewers suggest or approve cell edits.'],
                    ['sealIntegrityAlerts', 'Seal integrity failures', 'Immediate warning if a SHA-256 hash verification check fails.'],
                    ['weeklyDigest', 'Weekly reliability digest', 'Summary email of documents processed, verified, and pending.'],
                  ] as [keyof UserPreferences['notifications'], string, string][]
                ).map(([key, titleText, desc]) => (
                  <div key={key} className="pref-row">
                    <div>
                      <div className="pref-title">{titleText}</div>
                      <div className="pref-desc">{desc}</div>
                    </div>
                    <label className="switch" aria-label={titleText}>
                      <input
                        type="checkbox"
                        checked={preferences.notifications[key]}
                        onChange={() => toggleNotification(key)}
                      />
                      <span className="switch-slider" />
                    </label>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
