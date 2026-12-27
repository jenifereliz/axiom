import { useMemo, useState } from 'react'
import {
  ChevronRight,
  FilePlus2,
  Folder,
  FolderPlus,
  HardDrive,
  LayoutGrid,
  List,
  Pencil,
  Search,
  Shield,
  Trash2,
  UploadCloud,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AccessModal } from '../components/AccessModal'
import { AddFileModal } from '../components/AddFileModal'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'
import { NewFolderModal } from '../components/NewFolderModal'
import { FileKindIcon, StatusBadge, TrustMeter } from '../components/StatusBadge'
import { useAuth, usePreferences, useToast } from '../context/hooks'
import { fileKindLabel, formatBytes, formatRelativeTime, loadDocuments } from '../services/documentService'
import {
  addFileToWorkspace,
  createFolder,
  deleteDocument,
  deleteFolder,
  getFolderBreadcrumbs,
  getResourceAccess,
  loadFolders,
  renameDocument,
  renameFolder,
  saveResourceAccess,
} from '../services/workspaceService'
import type { DocumentItem, ResourceAccessConfig, ResourceType, WorkspaceFolder } from '../types'

type SortKey = 'name' | 'updated' | 'size'

export function WorkspacePage() {
  const { user } = useAuth()
  const { preferences } = usePreferences()
  const { pushToast } = useToast()

  const [folders, setFolders] = useState<WorkspaceFolder[]>(() => loadFolders())
  const [documents, setDocuments] = useState<DocumentItem[]>(() => loadDocuments())
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortKey>('updated')

  const [newFolderOpen, setNewFolderOpen] = useState(false)
  const [addFileOpen, setAddFileOpen] = useState(false)
  const [accessConfig, setAccessConfig] = useState<ResourceAccessConfig | null>(null)
  const [accessOpen, setAccessOpen] = useState(false)

  const [renameTarget, setRenameTarget] = useState<{
    id: string
    type: ResourceType
    name: string
  } | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const breadcrumbs = useMemo(
    () => getFolderBreadcrumbs(folders, currentFolderId),
    [folders, currentFolderId],
  )
  const currentFolder = breadcrumbs[breadcrumbs.length - 1] ?? null

  const childFolders = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = folders.filter((f) => f.parentId === currentFolderId)
    const filtered = q ? base.filter((f) => f.name.toLowerCase().includes(q)) : base
    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  }, [folders, currentFolderId, search, sortBy])

  const childDocs = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = documents.filter((d) => d.folderId === currentFolderId)
    const filtered = q
      ? base.filter((d) => `${d.name} ${d.groupLabel ?? ''} ${d.ownerName}`.toLowerCase().includes(q))
      : base
    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'size') return b.sizeBytes - a.sizeBytes
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  }, [documents, currentFolderId, search, sortBy])

  function countItemsInFolder(folderId: string): number {
    const fCount = folders.filter((f) => f.parentId === folderId).length
    const dCount = documents.filter((d) => d.folderId === folderId).length
    return fCount + dCount
  }

  function handleCreateFolder(name: string, color: string) {
    if (!user) return
    const created = createFolder(name, currentFolderId, color, user)
    setFolders((prev) => [created, ...prev])
    pushToast(`Created folder "${created.name}".`, 'success')
  }

  function handleAddFile(input: { name: string; sizeBytes: number; groupLabel?: string }) {
    if (!user) return
    const created = addFileToWorkspace({
      ...input,
      folderId: currentFolderId,
      owner: user,
    })
    setDocuments((prev) => [created, ...prev])
    pushToast(`Added "${created.name}" to workspace.`, 'success')
  }

  function openAccessModal(resource: {
    id: string
    type: ResourceType
    name: string
    sealHash?: string | null
  }) {
    if (!user) return
    const cfg = getResourceAccess(resource.id, resource.type, resource.name, user, resource.sealHash)
    setAccessConfig(cfg)
    setAccessOpen(true)
  }

  function handleSaveAccess(next: ResourceAccessConfig) {
    if (!user) return
    saveResourceAccess(next, user)
    setFolders(loadFolders())
    setDocuments(loadDocuments())
    pushToast(`Saved access permissions for "${next.resourceName}".`, 'success')
  }

  function handleDeleteFolder(folder: WorkspaceFolder) {
    const res = deleteFolder(folder.id)
    setFolders(res.folders)
    setDocuments(res.documents)
    pushToast(`Deleted folder "${folder.name}".`, 'info')
  }

  function handleDeleteDoc(doc: DocumentItem) {
    const next = deleteDocument(doc.id)
    setDocuments(next)
    pushToast(`Removed "${doc.name}".`, 'info')
  }

  function openRename(id: string, type: ResourceType, name: string) {
    setRenameTarget({ id, type, name })
    setRenameValue(name)
  }

  function confirmRename() {
    if (!renameTarget || !renameValue.trim()) return
    if (renameTarget.type === 'folder') {
      setFolders(renameFolder(renameTarget.id, renameValue))
    } else {
      setDocuments(renameDocument(renameTarget.id, renameValue))
    }
    pushToast(`Renamed to "${renameValue.trim()}".`, 'success')
    setRenameTarget(null)
  }

  const isEmpty = childFolders.length === 0 && childDocs.length === 0

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Workspace</h1>
          <p className="page-description">
            Organize audited documents in folders, add new files, and manage role-based access with masking and expiring links.
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setNewFolderOpen(true)}>
            <FolderPlus size={16} />
            New folder
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setAddFileOpen(true)}>
            <FilePlus2 size={16} />
            Add file
          </button>
          <Link to="/upload" className="btn btn-secondary">
            <UploadCloud size={15} />
            Batch upload
          </Link>
        </div>
      </div>

      {/* Breadcrumbs & Toolbar */}
      <section className="card" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <nav className="breadcrumbs" aria-label="Workspace path">
            <button
              type="button"
              className={`crumb-btn ${currentFolderId === null ? 'current' : ''}`}
              onClick={() => setCurrentFolderId(null)}
            >
              <HardDrive size={15} />
              My Vault
            </button>
            {breadcrumbs.map((folder, idx) => (
              <span key={folder.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <ChevronRight size={14} color="var(--text-muted)" />
                <button
                  type="button"
                  className={`crumb-btn ${idx === breadcrumbs.length - 1 ? 'current' : ''}`}
                  onClick={() => setCurrentFolderId(folder.id)}
                >
                  {folder.name}
                </button>
              </span>
            ))}
          </nav>

          <div className="toolbar">
            <div className="input-with-icon" style={{ width: 220 }}>
              <span className="input-icon">
                <Search size={14} />
              </span>
              <input
                type="search"
                className="input"
                style={{ paddingTop: 6, paddingBottom: 6 }}
                placeholder="Filter this folder..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select"
              style={{ width: 132, paddingTop: 6, paddingBottom: 6 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort items"
            >
              <option value="updated">Sort: Recent</option>
              <option value="name">Sort: Name</option>
              <option value="size">Sort: Size</option>
            </select>

            <div className="segmented" role="group" aria-label="View mode">
              <button
                type="button"
                className={`seg-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                className={`seg-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <List size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {isEmpty ? (
        <section className="card">
          <EmptyState
            icon={<Folder size={24} />}
            title={search ? 'No items match your search' : 'This folder is empty'}
            description={
              search
                ? 'Try clearing your search filter to view all folders and documents here.'
                : 'Create a subfolder or add a file to start organizing documents in this location.'
            }
            action={
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNewFolderOpen(true)}>
                  <FolderPlus size={14} />
                  New folder
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setAddFileOpen(true)}>
                  <FilePlus2 size={14} />
                  Add file
                </button>
              </div>
            }
          />
        </section>
      ) : viewMode === 'grid' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Folders Grid */}
          {childFolders.length > 0 && (
            <section>
              <div className="ws-section-title">Folders ({childFolders.length})</div>
              <div className="folder-grid">
                {childFolders.map((folder) => {
                  const itemCount = countItemsInFolder(folder.id)
                  return (
                    <div
                      key={folder.id}
                      className="folder-card"
                      onDoubleClick={() => setCurrentFolderId(folder.id)}
                      onClick={() => setCurrentFolderId(folder.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setCurrentFolderId(folder.id)
                      }}
                    >
                      <Folder size={26} fill={folder.color} color={folder.color} style={{ flexShrink: 0 }} />
                      <div className="folder-info">
                        <div className="folder-name" title={folder.name}>
                          {folder.name}
                        </div>
                        <div className="folder-meta">
                          {itemCount} item{itemCount === 1 ? '' : 's'}
                          {folder.sharedWithCount > 0 ? ` · ${folder.sharedWithCount} shared` : ''}
                        </div>
                      </div>
                      <div
                        style={{ display: 'flex', gap: 2 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          title="Manage access"
                          aria-label={`Manage access for ${folder.name}`}
                          onClick={() =>
                            openAccessModal({ id: folder.id, type: 'folder', name: folder.name })
                          }
                        >
                          <Shield size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          title="Rename folder"
                          aria-label={`Rename ${folder.name}`}
                          onClick={() => openRename(folder.id, 'folder', folder.name)}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          title="Delete folder"
                          aria-label={`Delete ${folder.name}`}
                          onClick={() => handleDeleteFolder(folder)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Files Grid */}
          {childDocs.length > 0 && (
            <section>
              <div className="ws-section-title">Files ({childDocs.length})</div>
              <div className="file-grid">
                {childDocs.map((doc) => (
                  <article key={doc.id} className="file-card">
                    <div className="file-preview">
                      <FileKindIcon kind={doc.kind} size={22} />
                      <div className="file-preview-badge">
                        <StatusBadge status={doc.status} />
                      </div>
                    </div>
                    <div className="file-card-body">
                      <div>
                        <div className="doc-name" style={{ maxWidth: '100%' }} title={doc.name}>
                          {doc.name}
                        </div>
                        <div className="doc-meta">
                          {fileKindLabel(doc.kind)} · {formatBytes(doc.sizeBytes)} · v{doc.version}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                        <TrustMeter
                          score={doc.trustScore}
                          highThreshold={preferences.trustThresholdHigh}
                          warnThreshold={preferences.trustThresholdWarn}
                        />
                        {doc.sharedWithCount > 0 && (
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Users size={12} /> {doc.sharedWithCount}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="file-card-footer">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          openAccessModal({
                            id: doc.id,
                            type: 'document',
                            name: doc.name,
                            sealHash: doc.sealHash,
                          })
                        }
                      >
                        <Shield size={13} />
                        Access
                      </button>
                      <div style={{ display: 'flex', gap: 2 }}>
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          title="Rename file"
                          aria-label={`Rename ${doc.name}`}
                          onClick={() => openRename(doc.id, 'document', doc.name)}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          title="Delete file"
                          aria-label={`Delete ${doc.name}`}
                          onClick={() => handleDeleteDoc(doc)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <section className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Trust</th>
                  <th>Shared</th>
                  <th>Updated</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {childFolders.map((folder) => (
                  <tr key={folder.id}>
                    <td>
                      <button
                        type="button"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 10,
                          border: 0,
                          background: 'transparent',
                          padding: 0,
                          color: 'var(--text-primary)',
                          fontWeight: 600,
                        }}
                        onClick={() => setCurrentFolderId(folder.id)}
                      >
                        <Folder size={20} fill={folder.color} color={folder.color} />
                        {folder.name}
                      </button>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{folder.ownerName}</td>
                    <td>
                      <span className="badge badge-neutral">Folder</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>—</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {folder.sharedWithCount > 0 ? `${folder.sharedWithCount} people` : 'Private'}
                    </td>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatRelativeTime(folder.updatedAt)}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          openAccessModal({ id: folder.id, type: 'folder', name: folder.name })
                        }
                      >
                        <Shield size={13} />
                        Access
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        onClick={() => openRename(folder.id, 'folder', folder.name)}
                        aria-label={`Rename ${folder.name}`}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        onClick={() => handleDeleteFolder(folder)}
                        aria-label={`Delete ${folder.name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}

                {childDocs.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <div className="doc-cell">
                        <FileKindIcon kind={doc.kind} />
                        <div>
                          <div className="doc-name">{doc.name}</div>
                          <div className="doc-meta">
                            {formatBytes(doc.sizeBytes)} · v{doc.version}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{doc.ownerName}</td>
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
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {doc.sharedWithCount > 0 ? `${doc.sharedWithCount} people` : 'Private'}
                    </td>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatRelativeTime(doc.updatedAt)}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          openAccessModal({
                            id: doc.id,
                            type: 'document',
                            name: doc.name,
                            sealHash: doc.sealHash,
                          })
                        }
                      >
                        <Shield size={13} />
                        Access
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        onClick={() => openRename(doc.id, 'document', doc.name)}
                        aria-label={`Rename ${doc.name}`}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        onClick={() => handleDeleteDoc(doc)}
                        aria-label={`Delete ${doc.name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modals */}
      <NewFolderModal
        open={newFolderOpen}
        parentFolderName={currentFolder?.name ?? null}
        onClose={() => setNewFolderOpen(false)}
        onCreate={handleCreateFolder}
      />

      <AddFileModal
        open={addFileOpen}
        folderName={currentFolder?.name ?? null}
        onClose={() => setAddFileOpen(false)}
        onAdd={handleAddFile}
      />

      <AccessModal
        open={accessOpen}
        config={accessConfig}
        onClose={() => {
          setAccessOpen(false)
          setAccessConfig(null)
        }}
        onSave={handleSaveAccess}
        onNotify={pushToast}
      />

      <Modal
        open={renameTarget !== null}
        title={`Rename ${renameTarget?.type ?? 'item'}`}
        onClose={() => setRenameTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setRenameTarget(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmRename}>
              Save name
            </button>
          </>
        }
      >
        <label className="field">
          <span className="field-label">New name</span>
          <input
            type="text"
            className="input"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmRename()
            }}
            autoFocus
          />
        </label>
      </Modal>
    </div>
  )
}
