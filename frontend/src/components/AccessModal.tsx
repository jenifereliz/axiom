import { useState, type FormEvent } from 'react'
import {
  Check,
  Copy,
  EyeOff,
  Link2,
  Lock,
  Plus,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react'
import type { AccessCollaborator, ResourceAccessConfig, UserRole } from '../types'
import { createShareLinkObject } from '../services/workspaceService'
import { Modal } from './Modal'
import { RoleBadge } from './RoleBadge'

interface AccessModalProps {
  open: boolean
  config: ResourceAccessConfig | null
  onClose: () => void
  onSave: (next: ResourceAccessConfig) => void
  onNotify: (message: string, tone?: 'success' | 'info' | 'warning' | 'error') => void
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function AccessModal({ open, config, onClose, onSave, onNotify }: AccessModalProps) {
  const [draft, setDraft] = useState<ResourceAccessConfig | null>(config)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<Exclude<UserRole, 'owner'>>('viewer')
  const [inviteError, setInviteError] = useState('')
  const [expandedCollabId, setExpandedCollabId] = useState<string | null>(null)
  const [linkRole, setLinkRole] = useState<Exclude<UserRole, 'owner'>>('viewer')
  const [linkDays, setLinkDays] = useState(7)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Reset draft whenever modal opens for a different resource
  if (open && config && draft?.resourceId !== config.resourceId) {
    setDraft(config)
    setExpandedCollabId(null)
    setInviteEmail('')
    setInviteError('')
  }

  if (!open || !draft) return null

  function handleAddCollaborator(e: FormEvent) {
    e.preventDefault()
    if (!draft) return
    const email = inviteEmail.trim().toLowerCase()
    if (!email || !email.includes('@')) {
      setInviteError('Enter a valid collaborator email address.')
      return
    }
    if (draft.collaborators.some((c) => c.email.toLowerCase() === email)) {
      setInviteError('This user already has access.')
      return
    }

    const guessedName = email
      .split('@')[0]
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())

    const nextCollab: AccessCollaborator = {
      id: `col-${Date.now()}`,
      name: guessedName,
      email,
      role: inviteRole,
      grantedAt: new Date().toISOString(),
      grantedBy: 'Current User',
      columnRestriction: 'all',
      allowedColumns: [],
      rowFilter: null,
      maskSensitiveFields: draft.maskSensitiveByDefault,
    }

    setDraft({
      ...draft,
      visibility: draft.visibility === 'private' ? 'restricted' : draft.visibility,
      collaborators: [...draft.collaborators, nextCollab],
    })
    setInviteEmail('')
    setInviteError('')
    setExpandedCollabId(nextCollab.id)
  }

  function updateCollaborator(id: string, patch: Partial<AccessCollaborator>) {
    if (!draft) return
    setDraft({
      ...draft,
      collaborators: draft.collaborators.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    })
  }

  function removeCollaborator(id: string) {
    if (!draft) return
    setDraft({
      ...draft,
      collaborators: draft.collaborators.filter((c) => c.id !== id),
    })
  }

  function toggleColumn(collab: AccessCollaborator, col: string) {
    const exists = collab.allowedColumns.includes(col)
    const nextCols = exists
      ? collab.allowedColumns.filter((c) => c !== col)
      : [...collab.allowedColumns, col]
    updateCollaborator(collab.id, { allowedColumns: nextCols })
  }

  function handleCreateLink() {
    if (!draft) return
    const nextLink = createShareLinkObject(linkRole, linkDays, draft.maskSensitiveByDefault)
    setDraft({
      ...draft,
      visibility: 'link_view',
      shareLinks: [nextLink, ...draft.shareLinks],
    })
    onNotify('Expiring share link generated (mock).', 'success')
  }

  function revokeLink(id: string) {
    if (!draft) return
    setDraft({
      ...draft,
      shareLinks: draft.shareLinks.map((l) => (l.id === id ? { ...l, revoked: true } : l)),
    })
  }

  function copyLink(id: string, url: string) {
    navigator.clipboard?.writeText(url).catch(() => {})
    setCopiedId(id)
    onNotify('Share link copied to clipboard.', 'info')
    window.setTimeout(() => setCopiedId(null), 1600)
  }

  function handleSave() {
    if (!draft) return
    onSave(draft)
    setDraft(null)
    onClose()
  }

  return (
    <Modal
      open={open}
      size="lg"
      title={`Manage access — ${draft.resourceName}`}
      subtitle={`Control roles, column/row visibility, sensitive masking, and expiring links for this ${draft.resourceType}.`}
      onClose={() => {
        setDraft(null)
        onClose()
      }}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setDraft(null)
              onClose()
            }}
          >
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            <Shield size={15} />
            Save access policy
          </button>
        </>
      }
    >
      {/* Add Collaborator */}
      <form onSubmit={handleAddCollaborator} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <UserPlus size={14} /> Add people
        </span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            type="email"
            className="input"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="auditor@company.com"
            value={inviteEmail}
            onChange={(e) => {
              setInviteEmail(e.target.value)
              setInviteError('')
            }}
          />
          <select
            className="select"
            style={{ width: 132 }}
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as Exclude<UserRole, 'owner'>)}
            aria-label="Collaborator role"
          >
            <option value="viewer">Viewer</option>
            <option value="reviewer">Reviewer</option>
          </select>
          <button type="submit" className="btn btn-secondary">
            <Plus size={15} />
            Add
          </button>
        </div>
        {inviteError && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{inviteError}</span>}
      </form>

      {/* General & Masking settings */}
      <div
        style={{
          padding: 13,
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-subtle)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={15} color="var(--accent)" />
            <span style={{ fontSize: 13, fontWeight: 600 }}>Visibility</span>
          </div>
          <select
            className="select"
            style={{ width: 220 }}
            value={draft.visibility}
            onChange={(e) => setDraft({ ...draft, visibility: e.target.value as ResourceAccessConfig['visibility'] })}
            aria-label="General access visibility"
          >
            <option value="private">Private (only owner)</option>
            <option value="restricted">Restricted (added collaborators)</option>
            <option value="link_view">Anyone with expiring link</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
              <EyeOff size={14} color="var(--warning)" />
              Mask sensitive fields by default
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              Auto-detected: {draft.detectedSensitiveFields.join(', ') || 'None'}
            </div>
          </div>
          <label className="switch" aria-label="Mask sensitive fields by default">
            <input
              type="checkbox"
              checked={draft.maskSensitiveByDefault}
              onChange={(e) => setDraft({ ...draft, maskSensitiveByDefault: e.target.checked })}
            />
            <span className="switch-slider" />
          </label>
        </div>
      </div>

      {/* Collaborator list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="field-label">People with access ({draft.collaborators.length})</span>
        {draft.collaborators.map((collab) => {
          const isOwner = collab.role === 'owner'
          const expanded = expandedCollabId === collab.id
          return (
            <div key={collab.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="collab-row">
                <div className="collab-info">
                  <span
                    className="avatar avatar-sm"
                    style={{ background: isOwner ? 'var(--sealed)' : 'var(--accent)' }}
                  >
                    {getInitials(collab.name)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{collab.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{collab.email}</div>
                  </div>
                </div>

                {isOwner ? (
                  <RoleBadge role="owner" />
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setExpandedCollabId(expanded ? null : collab.id)}
                    >
                      {expanded ? 'Hide rules' : 'Row/Col rules'}
                    </button>
                    <select
                      className="select"
                      style={{ width: 112, padding: '5px 8px', fontSize: 12.5 }}
                      value={collab.role}
                      onChange={(e) =>
                        updateCollaborator(collab.id, {
                          role: e.target.value as Exclude<UserRole, 'owner'>,
                        })
                      }
                      aria-label={`Role for ${collab.name}`}
                    >
                      <option value="viewer">Viewer</option>
                      <option value="reviewer">Reviewer</option>
                    </select>
                    <button
                      type="button"
                      className="icon-btn icon-btn-sm"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => removeCollaborator(collab.id)}
                      aria-label={`Remove ${collab.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              {!isOwner && expanded && (
                <div
                  style={{
                    marginLeft: 16,
                    padding: 12,
                    borderLeft: '2px solid var(--accent)',
                    background: 'var(--bg-subtle)',
                    borderRadius: '0 8px 8px 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 500 }}>Mask sensitive fields for this user</span>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={collab.maskSensitiveFields}
                        onChange={(e) =>
                          updateCollaborator(collab.id, { maskSensitiveFields: e.target.checked })
                        }
                      />
                      <span className="switch-slider" />
                    </label>
                  </div>

                  <div className="field">
                    <span className="field-label">Column access</span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className={`chip-toggle ${collab.columnRestriction === 'all' ? 'selected' : ''}`}
                        onClick={() => updateCollaborator(collab.id, { columnRestriction: 'all' })}
                      >
                        All columns
                      </button>
                      <button
                        type="button"
                        className={`chip-toggle ${collab.columnRestriction === 'selected' ? 'selected' : ''}`}
                        onClick={() =>
                          updateCollaborator(collab.id, {
                            columnRestriction: 'selected',
                            allowedColumns:
                              collab.allowedColumns.length > 0
                                ? collab.allowedColumns
                                : draft.availableColumns.slice(0, 3),
                          })
                        }
                      >
                        Selected columns only
                      </button>
                    </div>
                    {collab.columnRestriction === 'selected' && (
                      <div className="chip-grid" style={{ marginTop: 6 }}>
                        {draft.availableColumns.map((col) => (
                          <button
                            key={col}
                            type="button"
                            className={`chip-toggle ${collab.allowedColumns.includes(col) ? 'selected' : ''}`}
                            onClick={() => toggleColumn(collab, col)}
                          >
                            {col}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <label className="field">
                    <span className="field-label">Row filter (optional)</span>
                    <input
                      type="text"
                      className="input mono"
                      style={{ fontSize: 12 }}
                      placeholder="e.g. Region IN (North, West)"
                      value={collab.rowFilter ?? ''}
                      onChange={(e) =>
                        updateCollaborator(collab.id, { rowFilter: e.target.value || null })
                      }
                    />
                  </label>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Expiring Share Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Link2 size={14} /> Expiring share links
        </span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="select"
            style={{ width: 130 }}
            value={linkRole}
            onChange={(e) => setLinkRole(e.target.value as Exclude<UserRole, 'owner'>)}
            aria-label="Share link role"
          >
            <option value="viewer">Viewer link</option>
            <option value="reviewer">Reviewer link</option>
          </select>
          <select
            className="select"
            style={{ width: 140 }}
            value={linkDays}
            onChange={(e) => setLinkDays(Number(e.target.value))}
            aria-label="Link expiry"
          >
            <option value={1}>Expires in 24h</option>
            <option value={7}>Expires in 7 days</option>
            <option value={30}>Expires in 30 days</option>
          </select>
          <button type="button" className="btn btn-secondary" onClick={handleCreateLink}>
            <Link2 size={14} />
            Generate link
          </button>
        </div>

        {draft.shareLinks.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {draft.shareLinks.map((lnk) => (
              <div
                key={lnk.id}
                className="collab-row"
                style={{ opacity: lnk.revoked ? 0.55 : 1, padding: '8px 10px' }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    className="mono"
                    style={{
                      fontSize: 12,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      textDecoration: lnk.revoked ? 'line-through' : 'none',
                    }}
                  >
                    {lnk.url}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {lnk.role.toUpperCase()} · {lnk.revoked ? 'Revoked' : `Expires ${new Date(lnk.expiresAt).toLocaleDateString()}`} · {lnk.views} views
                  </div>
                </div>
                {!lnk.revoked && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => copyLink(lnk.id, lnk.url)}
                    >
                      {copiedId === lnk.id ? <Check size={14} /> : <Copy size={14} />}
                      {copiedId === lnk.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => revokeLink(lnk.id)}
                    >
                      Revoke
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}
