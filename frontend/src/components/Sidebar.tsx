import {
  FileCheck2,
  FolderKanban,
  GitCompareArrows,
  Home,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

interface SidebarProps {
  open: boolean
  onClose: () => void
  documentCount: number
}

const PRIMARY_NAV = [
  { to: '/', label: 'Overview', Icon: Home, end: true },
  { to: '/workspace', label: 'Workspace', Icon: FolderKanban, end: false },
  { to: '/upload', label: 'Upload', Icon: UploadCloud, end: false },
  { to: '/settings', label: 'Settings', Icon: Settings, end: false },
]

const UPCOMING_NAV = [
  { label: 'Verification Review', Icon: FileCheck2 },
  { label: 'Compare Docs', Icon: GitCompareArrows },
  { label: 'Analytics Dashboard', Icon: LayoutDashboard },
  { label: 'Audit Log', Icon: ScrollText },
]

export function Sidebar({ open, onClose, documentCount }: SidebarProps) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" className="sidebar-brand" onClick={onClose}>
            <span className="brand-mark" aria-hidden="true">
              <ShieldCheck size={17} />
            </span>
            <span>
              <span className="brand-name">Axiom</span>
              <span className="brand-tag">Intelligence Vault</span>
            </span>
          </Link>
          <button
            type="button"
            className="icon-btn icon-btn-sm navbar-menu-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="sidebar-section">
          <div className="sidebar-section-label">Core</div>
          {PRIMARY_NAV.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Pipeline Modules</div>
          {UPCOMING_NAV.map(({ label, Icon }) => (
            <div key={label} className="nav-item nav-item-muted" aria-disabled="true">
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
              <span className="nav-soon">Soon</span>
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="vault-card">
            <div className="vault-card-head">
              <ShieldCheck size={14} color="var(--success)" aria-hidden="true" />
              <span>Encrypted Vault</span>
            </div>
            <div className="vault-bar" aria-hidden="true">
              <div className="vault-bar-fill" />
            </div>
            <div className="vault-card-meta">
              {documentCount} documents indexed · AES-256-GCM (mock)
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
