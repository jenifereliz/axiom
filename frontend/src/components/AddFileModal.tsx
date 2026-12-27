import { useRef, useState, type FormEvent } from 'react'
import { FilePlus2, UploadCloud } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatBytes } from '../services/documentService'
import { Modal } from './Modal'

interface AddFileModalProps {
  open: boolean
  folderName: string | null
  onClose: () => void
  onAdd: (file: { name: string; sizeBytes: number; groupLabel?: string }) => void
}

export function AddFileModal({ open, folderName, onClose, onAdd }: AddFileModalProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState('')
  const [sizeBytes, setSizeBytes] = useState<number>(420_000)
  const [groupLabel, setGroupLabel] = useState('')
  const [error, setError] = useState('')

  function reset() {
    setFileName('')
    setSizeBytes(420_000)
    setGroupLabel('')
    setError('')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!fileName.trim()) {
      setError('Choose a file from your computer or enter a file name.')
      return
    }
    onAdd({
      name: fileName.trim(),
      sizeBytes,
      groupLabel: groupLabel.trim() || undefined,
    })
    reset()
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Add new file"
      subtitle={folderName ? `Adds directly into "${folderName}"` : 'Adds directly to workspace root'}
      onClose={() => {
        reset()
        onClose()
      }}
      footer={
        <>
          <Link to="/upload" className="btn btn-ghost" style={{ marginRight: 'auto' }} onClick={onClose}>
            <UploadCloud size={15} />
            Multi-file Upload
          </Link>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="add-file-form" className="btn btn-primary">
            <FilePlus2 size={15} />
            Add file
          </button>
        </>
      }
    >
      <form id="add-file-form" onSubmit={handleSubmit} className="auth-form">
        {error && <div className="auth-error">{error}</div>}

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.xlsx,.xls"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) {
              setFileName(file.name)
              setSizeBytes(file.size || 256_000)
              setError('')
            }
          }}
        />

        <button
          type="button"
          className="btn btn-secondary"
          style={{ justifyContent: 'center', padding: '14px 16px', borderStyle: 'dashed' }}
          onClick={() => inputRef.current?.click()}
        >
          <UploadCloud size={16} />
          Choose PDF, image, CSV, XLSX, or TXT file
        </button>

        <label className="field">
          <span className="field-label">File name</span>
          <input
            type="text"
            className="input"
            placeholder="e.g. December_Audit_Report.pdf"
            value={fileName}
            onChange={(e) => {
              setFileName(e.target.value)
              setError('')
            }}
          />
          <span className="field-hint">Estimated size: {formatBytes(sizeBytes)} (mock storage)</span>
        </label>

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
      </form>
    </Modal>
  )
}
