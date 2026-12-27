import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  UserPlus,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, usePreferences } from '../context/hooks'
import { formatRelativeTime, loadNotifications } from '../services/documentService'
import { RoleBadge } from './RoleBadge'

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/workspace': 'Workspace Vault',
  '/upload': 'Upload Documents',
  '/settings': 'Settings',
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function Navbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { effectiveTheme, toggleTheme } = usePreferences()
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifications, setNotifications] = useState(() => loadNotifications())

  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length
  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Axiom'

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  function handleSignOut() {
    setProfileOpen(false)
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="icon-btn navbar-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <span className="navbar-crumb">{pageTitle}</span>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={`Switch to ${effectiveTheme === 'dark' ? 'light' : 'dark'} theme`}
          aria-label={`Switch to ${effectiveTheme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {effectiveTheme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <div className="dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className={`icon-btn ${unreadCount > 0 ? 'notif-dot' : ''}`}
            onClick={() => {
              setNotifOpen((v) => !v)
              setProfileOpen(false)
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={17} />
          </button>

          {notifOpen && (
            <div className="dropdown-menu dropdown-wide">
              <div className="dropdown-header">
                <strong style={{ fontSize: 13 }}>Notifications ({unreadCount})</strong>
                {unreadCount > 0 && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={markAllRead}>
                    Mark all read
                  </button>
                )}
              </div>
              <div className="notif-list">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`notif-row ${n.read ? '' : 'unread'}`}
                    style={{ cursor: n.route ? 'pointer' : 'default' }}
                    onClick={() => {
                      if (n.route) {
                        navigate(n.route)
                        setNotifOpen(false)
                      }
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontSize: 12.5 }}>{n.title}</strong>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(n.timestamp)}
                      </span>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{n.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '4px 8px 4px 4px', gap: 8 }}
            onClick={() => {
              setProfileOpen((v) => !v)
              setNotifOpen(false)
            }}
            aria-expanded={profileOpen}
          >
            <span
              className="avatar"
              style={{ background: user?.avatarColor ?? 'var(--accent)' }}
              aria-hidden="true"
            >
              {getInitials(user?.name ?? 'Guest')}
            </span>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
              {user?.name?.split(' ')[0] ?? 'Guest'}
            </span>
          </button>

          {profileOpen && (
            <div className="dropdown-menu">
              {user ? (
                <>
                  <div style={{ padding: '8px 10px 10px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{user.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{user.email}</div>
                    <RoleBadge role={user.role} />
                  </div>
                  <Link
                    to="/settings"
                    className="dropdown-item"
                    onClick={() => setProfileOpen(false)}
                  >
                    <Settings size={15} />
                    Settings &amp; Preferences
                  </Link>
                  <Link
                    to="/login"
                    className="dropdown-item"
                    onClick={() => setProfileOpen(false)}
                  >
                    <LogIn size={15} />
                    Sign In Page
                  </Link>
                  <Link
                    to="/register"
                    className="dropdown-item"
                    onClick={() => setProfileOpen(false)}
                  >
                    <UserPlus size={15} />
                    Registration Page
                  </Link>
                  <button
                    type="button"
                    className="dropdown-item dropdown-item-danger"
                    onClick={handleSignOut}
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                    <LogIn size={15} />
                    Sign In
                  </Link>
                  <Link to="/register" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                    <UserPlus size={15} />
                    Create Account
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
