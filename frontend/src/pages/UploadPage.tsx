import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  FolderKanban,
  RotateCcw,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { FileKindIcon } from '../components/StatusBadge'
import { useAuth, useToast } from '../context/hooks'
import {
  UPLOAD_STAGE_SEQUENCE,
  formatBytes,
  inferFileKind,
  loadDocuments,
  registerUploadedDocument,
  stageForProgress,
} from '../services/documentService'
import { loadFolders } from '../services/workspaceService'
import type { UploadTaskItem } from '../types'

const ACCEPTED_EXT = '.pdf,.png,.jpg,.jpeg,.webp,.tif,.tiff,.txt,.csv,.xlsx,.xls'

export function UploadPage() {
  const { user } = useAuth()
  const { pushToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const timersRef = useRef<Map<string, number>>(new Map())

  const [folders] = useState(() => loadFolders())
  const [existingDocs] = useState(() => loadDocuments())

  const [groupLabel, setGroupLabel] = useState('')
  const [destinationFolderId, setDestinationFolderId] = useState<string>('')
  const [isRevision, setIsRevision] = useState(false)
  const [revisionDocId, setRevisionDocId] = useState<string>(existingDocs[0]?.id ?? '')
  const [dragging, setDragging] = useState(false)
  const [tasks, setTasks] = useState<UploadTaskItem[]>([])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearInterval(id))
      timers.clear()
    }
  }, [])

  function runSimulatedUpload(task: UploadTaskItem) {
    const existingTimer = timersRef.current.get(task.localId)
    if (existingTimer) window.clearInterval(existingTimer)

    // Faster for smaller files, realistic paced bar for larger ones
    const tickMs = 180
    const stepBase = task.fileSize > 3_000_000 ? 5 : task.fileSize > 1_000_000 ? 7 : 10

    const intervalId = window.setInterval(() => {
      setTasks((prev) =>
        prev.map((item) => {
          if (item.localId !== task.localId) return item
          if (item.stage === 'error' || item.stage === 'done') return item

          const nextProgress = Math.min(100, item.progress + stepBase + Math.floor(Math.random() * 5))
          const nextStage = stageForProgress(nextProgress)

          if (nextProgress >= 100) {
            window.clearInterval(intervalId)
            timersRef.current.delete(task.localId)
            const registered = user
              ? registerUploadedDocument({
                  name: item.fileName,
                  folderId: destinationFolderId || null,
                  sizeBytes: item.fileSize,
                  owner: user,
                  groupLabel: item.groupLabel || undefined,
                  isRevision: item.isRevision,
                  revisionOfDocumentId: item.revisionOfDocumentId,
                })
              : null

            return {
              ...item,
              progress: 100,
              stage: 'done',
              documentId: registered?.id ?? null,
            }
          }

          return {
            ...item,
            progress: nextProgress,
            stage: nextStage,
          }
        }),
      )
    }, tickMs)

    timersRef.current.set(task.localId, intervalId)
  }

  function enqueueFiles(files: FileList | File[]) {
    const list = Array.from(files)
    if (list.length === 0) return

    const created: UploadTaskItem[] = list.map((file, idx) => ({
      localId: `upl-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      fileName: file.name,
      fileSize: file.size || 245_000,
      mimeType: file.type || 'application/octet-stream',
      progress: 0,
      stage: 'uploading',
      groupLabel: groupLabel.trim(),
      isRevision,
      revisionOfDocumentId: isRevision ? revisionDocId || null : null,
      errorMessage: null,
      documentId: null,
      startedAt: new Date().toISOString(),
    }))

    setTasks((prev) => [...created, ...prev])
    created.forEach((task) => runSimulatedUpload(task))
    pushToast(
      `Queued ${created.length} file${created.length > 1 ? 's' : ''} for upload & verification.`,
      'info',
    )
  }

  function retryTask(task: UploadTaskItem) {
    const reset: UploadTaskItem = {
      ...task,
      progress: 0,
      stage: 'uploading',
      errorMessage: null,
    }
    setTasks((prev) => prev.map((t) => (t.localId === task.localId ? reset : t)))
    runSimulatedUpload(reset)
  }

  function removeTask(localId: string) {
    const t = timersRef.current.get(localId)
    if (t) {
      window.clearInterval(t)
      timersRef.current.delete(localId)
    }
    setTasks((prev) => prev.filter((item) => item.localId !== localId))
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((item) => item.stage !== 'done'))
  }

  const completedCount = tasks.filter((t) => t.stage === 'done').length
  const activeCount = tasks.filter((t) => t.stage !== 'done' && t.stage !== 'error').length
  const overallProgress =
    tasks.length > 0
      ? Math.round(tasks.reduce((sum, item) => sum + item.progress, 0) / tasks.length)
      : 0

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Upload documents</h1>
          <p className="page-description">
            Submit one or more PDFs, scanned images, spreadsheets, or plain text exports for automated extraction, verification, and forensics.
          </p>
        </div>

        <div className="page-actions">
          <Link to="/workspace" className="btn btn-secondary">
            <FolderKanban size={15} />
            Open Workspace
          </Link>
        </div>
      </div>

      {/* Metadata Options */}
      <section className="card">
        <div className="card-body">
          <div className="upload-options">
            <label className="field">
              <span className="field-label">Group label (optional)</span>
              <input
                type="text"
                className="input"
                placeholder="e.g. FY26-Q4 or Vendor-Invoices"
                value={groupLabel}
                onChange={(e) => setGroupLabel(e.target.value)}
              />
            </label>

            <label className="field">
              <span className="field-label">Destination folder</span>
              <select
                className="select"
                value={destinationFolderId}
                onChange={(e) => setDestinationFolderId(e.target.value)}
              >
                <option value="">Workspace root</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="field">
              <span className="field-label">Document version mode</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 38 }}>
                <label className="switch" aria-label="Mark uploads as revised version">
                  <input
                    type="checkbox"
                    checked={isRevision}
                    onChange={(e) => setIsRevision(e.target.checked)}
                  />
                  <span className="switch-slider" />
                </label>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  Mark as revised version
                </span>
              </div>
            </div>
          </div>

          {isRevision && (
            <label className="field" style={{ marginTop: 14, maxWidth: 420 }}>
              <span className="field-label">Revision of existing document</span>
              <select
                className="select"
                value={revisionDocId}
                onChange={(e) => setRevisionDocId(e.target.value)}
              >
                {existingDocs.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} (v{doc.version})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </section>

      {/* Drag & Drop Zone */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED_EXT}
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files) enqueueFiles(e.target.files)
          e.target.value = ''
        }}
      />

      <div
        role="button"
        tabIndex={0}
        className={`dropzone ${dragging ? 'dragging' : ''}`}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            fileInputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (e.dataTransfer.files) enqueueFiles(e.dataTransfer.files)
        }}
      >
        <span className="dropzone-icon" aria-hidden="true">
          <UploadCloud size={26} />
        </span>
        <div>
          <strong style={{ fontSize: 16, color: 'var(--text-primary)', display: 'block' }}>
            Drop files here, or click to browse
          </strong>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Supports multiple PDF, PNG, JPG, WEBP, TXT, CSV, and XLSX files (simulated client-side pipeline).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={(e) => {
              e.stopPropagation()
              fileInputRef.current?.click()
            }}
          >
            <FilePlus2 size={14} />
            Select files
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={(e) => {
              e.stopPropagation()
              const sampleFiles = [
                new File(['sample'], 'Q1_Branch_Invoice_Batch.pdf', { type: 'application/pdf' }),
                new File(['sample'], 'Warehouse_Freight_Sheet.csv', { type: 'text/csv' }),
                new File(['sample'], 'Scanned_Receipt_092.png', { type: 'image/png' }),
              ]
              enqueueFiles(sampleFiles)
            }}
          >
            Simulate 3 sample uploads
          </button>
        </div>
      </div>

      {/* Upload Queue & Overall Progress */}
      <section className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="card-title">
              Upload queue {tasks.length > 0 ? `(${completedCount}/${tasks.length} complete)` : ''}
            </h2>
            <p className="card-subtitle">
              {activeCount > 0
                ? `${activeCount} file${activeCount > 1 ? 's' : ''} currently uploading and running verification stages`
                : completedCount > 0
                  ? 'All queued files uploaded and registered in your mock workspace.'
                  : 'Files you add will show live upload and processing progress here.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {completedCount > 0 && (
              <>
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearCompleted}>
                  Clear completed
                </button>
                <Link to="/workspace" className="btn btn-primary btn-sm">
                  View in Workspace
                  <ArrowRight size={14} />
                </Link>
              </>
            )}
          </div>
        </div>

        {tasks.length > 0 && (
          <div style={{ padding: '14px 20px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
              <strong style={{ color: 'var(--text-primary)' }}>Overall batch progress</strong>
              <span className="mono" style={{ fontWeight: 600, color: overallProgress === 100 ? 'var(--success)' : 'var(--accent)' }}>
                {overallProgress}%
              </span>
            </div>
            <div className="progress-track" role="progressbar" aria-valuenow={overallProgress} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`progress-fill ${overallProgress === 100 ? 'done' : ''}`}
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        )}

        {tasks.length === 0 ? (
          <EmptyState
            icon={<UploadCloud size={22} />}
            title="No files in queue yet"
            description="Drag multiple PDFs, scans, or CSVs into the dropzone above — or click 'Simulate 3 sample uploads' to preview the progress bars."
          />
        ) : (
          <div>
            {tasks.map((task) => {
              const kind = inferFileKind(task.fileName)
              const currentIdx = UPLOAD_STAGE_SEQUENCE.findIndex((s) => s.key === task.stage)

              return (
                <div key={task.localId} className="upload-item">
                  <div className="upload-item-head">
                    <div className="doc-cell">
                      <FileKindIcon kind={kind} />
                      <div style={{ minWidth: 0 }}>
                        <div className="doc-name" style={{ maxWidth: 420 }}>
                          {task.fileName}
                        </div>
                        <div className="doc-meta">
                          {formatBytes(task.fileSize)}
                          {task.groupLabel ? ` · Group: ${task.groupLabel}` : ''}
                          {task.isRevision ? ' · Revised version' : ''}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {task.stage === 'done' && (
                        <span className="badge badge-success">
                          <CheckCircle2 size={12} /> Complete
                        </span>
                      )}
                      {task.stage === 'error' && (
                        <span className="badge badge-danger">
                          <AlertCircle size={12} /> Error
                        </span>
                      )}
                      <span className="mono" style={{ fontSize: 12.5, fontWeight: 600, minWidth: 38, textAlign: 'right' }}>
                        {task.progress}%
                      </span>
                      {task.stage === 'error' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => retryTask(task)}>
                          <RotateCcw size={13} />
                          Retry
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        onClick={() => removeTask(task.localId)}
                        aria-label={`Remove ${task.fileName}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label={`${task.fileName} upload progress`}
                    aria-valuenow={task.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`progress-fill ${task.stage === 'done' ? 'done' : task.stage === 'error' ? 'error' : ''}`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>

                  <div className="stage-pills">
                    {UPLOAD_STAGE_SEQUENCE.slice(0, -1).map((stage, idx) => {
                      const done = task.stage === 'done' || idx < currentIdx
                      const active = task.stage !== 'done' && idx === currentIdx
                      return (
                        <span
                          key={stage.key}
                          className={`stage-pill ${done ? 'done' : active ? 'active' : ''}`}
                        >
                          {stage.label}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
