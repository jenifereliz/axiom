import { useState, type FormEvent } from 'react'
import { FolderPlus } from 'lucide-react'
import { Modal } from './Modal'

const FOLDER_COLORS = ['#2f54eb', '#0d9458', '#d97706', '#dc2626', '#5b5bd6', '#0284c7']

interface NewFolderModalProps {
  open: boolean
  parentFolderName: string | null
  onClose: () => void
  onCreate: (name: string, color: string) => void
}

export function NewFolderModal({ open, parentFolderName, onClose, onCreate }: NewFolderModalProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(FOLDER_COLORS[0])
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please enter a folder name.')
      return
    }
    onCreate(name.trim(), color)
    setName('')
    setColor(FOLDER_COLORS[0])
    setError('')
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Create new folder"
      subtitle={parentFolderName ? `Inside "${parentFolderName}"` : 'At root level of your encrypted workspace'}
      onClose={() => {
        setError('')
        onClose()
      }}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="new-folder-form" className="btn btn-primary">
            <FolderPlus size={15} />
            Create folder
          </button>
        </>
      }
    >
      <form id="new-folder-form" onSubmit={handleSubmit} className="auth-form">
        {error && <div className="auth-error">{error}</div>}
        <label className="field">
          <span className="field-label">Folder name</span>
          <input
            type="text"
            className="input"
            placeholder="e.g. Q1 Vendor Audits"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            autoFocus
          />
        </label>

        <div className="field">
          <span className="field-label">Folder color</span>
          <div className="color-swatches">
            {FOLDER_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                className={`swatch ${color === hex ? 'selected' : ''}`}
                style={{ background: hex }}
                onClick={() => setColor(hex)}
                aria-label={`Select color ${hex}`}
              />
            ))}
          </div>
        </div>
      </form>
    </Modal>
  )
}
