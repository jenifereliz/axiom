import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  FolderKanban,
  FolderPlus,
  Lock,
  MessageSquare,
  Search,
  Share2,
  Shield,
  UploadCloud,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { StatCard } from '../components/StatCard'
import { FileKindIcon, StatusBadge, TrustMeter } from '../components/StatusBadge'
import { useAuth, usePreferences } from '../context/hooks'
import {
  computeOverviewStats,
  formatBytes,
  formatRelativeTime,
  loadActivity,
  loadDocuments,
} from '../services/documentService'
import type { ActivityEvent, DocumentStatus } from '../types'

const ACTIVITY_STYLE: Record<
  ActivityEvent['type'],
  { bg: string; color: string; Icon: typeof UploadCloud }
> = {
  upload: { bg: 'var(--accent-soft)', color: 'var(--accent)', Icon: UploadCloud },
  verified: { bg: 'var(--success-soft)', color: 'var(--success)', Icon: CheckCircle2 },
  sealed: { bg: 'var(--sealed-soft)', color: 'var(--sealed)', Icon: Lock },
  shared: { bg: 'var(--shared-soft)', color: 'var(--shared)', Icon: Share2 },
  flagged: { bg: 'var(--warning-soft)', color: 'var(--warning)', Icon: AlertTriangle },
  comment: { bg: 'var(--bg-subtle)', color: 'var(--text-secondary)', Icon: MessageSquare },
  access_updated: { bg: 'var(--shared-soft)', color: 'var(--shared)', Icon: Shield },
  folder_created: { bg: 'var(--accent-soft)', color: 'var(--accent)', Icon: FolderPlus },
}

export function OverviewPage() {
  const { user } = useAuth()
  const { preferences } = usePreferences()
  const [documents] = useState(() => loadDocuments())
  const [activity] = useState(() => loadActivity())

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | DocumentStatus>('all')
  const [trustFilter, setTrustFilter] = useState<'all' | 'high' | 'warn' | 'low'>('all')

  const stats = useMemo(() => computeOverviewStats(documents), [documents])

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase()
    return documents.filter((doc) => {
      if (statusFilter !== 'all' && doc.status !== statusFilter) return false
      if (trustFilter === 'high' && (doc.trustScore === null || doc.trustScore < preferences.trustThresholdHigh)) {
        return false
      }
      if (
        trustFilter === 'warn' &&
        (doc.trustScore === null ||
          doc.trustScore < preferences.trustThresholdWarn ||
          doc.trustScore >= preferences.trustThresholdHigh)
      ) {
        return false
      }
      if (trustFilter === 'low' && (doc.trustScore === null || doc.trustScore >= preferences.trustThresholdWarn)) {
        return false
      }
      if (q) {
        const hay = `${doc.name} ${doc.ownerName} ${doc.groupLabel ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [documents, query, statusFilter, trustFilter, preferences.trustThresholdHigh, preferences.trustThresholdWarn])

  const donePct = stats.totalDocuments > 0 ? Math.round((stats.documentsDone / stats.totalDocuments) * 100) : 0

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name?.split(' ')[0] ?? 'Analyst'}
          </h1>
          <p className="page-description">
            Track completed verifications, review flagged documents, and open your encrypted workspace vault.
          </p>
        </div>

        <div className="page-actions">
          <Link to="/upload" className="btn btn-secondary">
            <UploadCloud size={16} />
            Upload documents
          </Link>
          <Link to="/workspace" className="btn btn-primary">
            <FolderKanban size={16} />
            Go to Workspace
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <section className="stat-grid" aria-label="Document summary metrics">
        <StatCard
          label="Documents done"
          value={stats.documentsDone}
          hint={`${donePct}% of ${stats.totalDocuments} total documents processed`}
          tone="success"
          icon={<FileCheck2 size={17} />}
        />
        <StatCard
          label="Needs review"
          value={stats.needsReview}
          hint="Flagged OCR cells or forensic alerts"
          tone="warning"
          icon={<AlertTriangle size={17} />}
        />
        <StatCard
          label="Sealed in vault"
          value={stats.sealedCount}
          hint="Signed with SHA-256 hash trees"
          tone="sealed"
          icon={<Lock size={17} />}
        />
        <StatCard
          label="Average trust score"
          value={`${stats.averageTrustScore}%`}
          hint={`${stats.sharedCount} documents shared externally/internally`}
          tone="accent"
          icon={<Shield size={17} />}
        />
      </section>

      {/* Main content grid: Recent Documents + Activity */}
      <div className="overview-grid">
        <section className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <h2 className="card-title">Recent documents</h2>
              <p className="card-subtitle">
                Showing {filteredDocs.length} of {documents.length} documents
              </p>
            </div>

            <Link to="/workspace" className="btn btn-ghost btn-sm">
              Open in Workspace
              <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
            <div className="toolbar">
              <div className="input-with-icon toolbar-search">
                <span className="input-icon">
                  <Search size={15} />
                </span>
                <input
                  type="search"
                  className="input"
                  placeholder="Search documents, owners, or group..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <select
                className="select"
                style={{ width: 150 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | DocumentStatus)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="verified">Verified</option>
                <option value="sealed">Sealed</option>
                <option value="shared">Shared</option>
                <option value="needs_review">Needs review</option>
                <option value="processing">Processing</option>
              </select>

              <select
                className="select"
                style={{ width: 150 }}
                value={trustFilter}
                onChange={(e) => setTrustFilter(e.target.value as 'all' | 'high' | 'warn' | 'low')}
                aria-label="Filter by trust score"
              >
                <option value="all">All trust levels</option>
                <option value="high">High (≥ {preferences.trustThresholdHigh}%)</option>
                <option value="warn">Medium ({preferences.trustThresholdWarn}–{preferences.trustThresholdHigh - 1}%)</option>
                <option value="low">Low (&lt; {preferences.trustThresholdWarn}%)</option>
              </select>
            </div>
          </div>

          {filteredDocs.length === 0 ? (
            <EmptyState
              icon={<FileText size={22} />}
              title="No matching documents"
              description="Try adjusting your search or filters, or upload a new document to get started."
              action={
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setQuery('')
                    setStatusFilter('all')
                    setTrustFilter('all')
                  }}
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Status</th>
                    <th>Trust score</th>
                    <th>Rules</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div className="doc-cell">
                          <FileKindIcon kind={doc.kind} />
                          <div style={{ minWidth: 0 }}>
                            <div className="doc-name" title={doc.name}>
                              {doc.name}
                            </div>
                            <div className="doc-meta">
                              v{doc.version} · {formatBytes(doc.sizeBytes)} · {doc.ownerName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={doc.status} />
                      </td>
                      <td>
                        <TrustMeter
                          score={doc.trustScore}
                          highThreshold={preferences.trustThresholdHigh}
                          warnThreshold={preferences.trustThresholdWarn}
                        />
                      </td>
                      <td className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {doc.rulesTotal > 0 ? `${doc.rulesPassed}/${doc.rulesTotal}` : '—'}
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(doc.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right rail: Activity feed + Quick Workspace CTA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent activity</h2>
                <p className="card-subtitle">Tamper-evident event feed preview</p>
              </div>
            </div>

            <div className="activity-list">
              {activity.slice(0, 6).map((evt) => {
                const { bg, color, Icon } = ACTIVITY_STYLE[evt.type]
                return (
                  <div key={evt.id} className="activity-item">
                    <span className="activity-icon" style={{ background: bg, color }} aria-hidden="true">
                      <Icon size={14} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <p className="activity-text">
                        <strong>{evt.actorName}</strong> {evt.message}
                      </p>
                      <div className="activity-meta">
                        {evt.documentName ? `${evt.documentName} · ` : ''}
                        {formatRelativeTime(evt.timestamp)}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section
            className="card"
            style={{
              padding: 20,
              background: 'linear-gradient(135deg, var(--accent-soft) 0%, var(--sealed-soft) 100%)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <strong style={{ fontSize: 14.5, color: 'var(--text-primary)' }}>
                Organize &amp; share inside Workspace
              </strong>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Create folders, add verified documents, manage collaborator roles, mask sensitive columns,
                and generate expiring share links.
              </p>
              <div>
                <Link to="/workspace" className="btn btn-primary btn-sm">
                  <FolderKanban size={14} />
                  Go to Workspace
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
