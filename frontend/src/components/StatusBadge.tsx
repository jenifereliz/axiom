import {
  AlertTriangle,
  CheckCircle2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  Share2,
} from 'lucide-react'
import type { DocumentStatus, FileKind } from '../types'

const STATUS_META: Record<
  DocumentStatus,
  { label: string; className: string; Icon: typeof CheckCircle2; spin?: boolean }
> = {
  processing: { label: 'Processing', className: 'badge badge-accent', Icon: Loader2, spin: true },
  needs_review: { label: 'Needs review', className: 'badge badge-warning', Icon: AlertTriangle },
  verified: { label: 'Verified', className: 'badge badge-success', Icon: CheckCircle2 },
  sealed: { label: 'Sealed', className: 'badge badge-sealed', Icon: Lock },
  shared: { label: 'Shared', className: 'badge badge-shared', Icon: Share2 },
}

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const { label, className, Icon, spin } = STATUS_META[status]
  return (
    <span className={className}>
      <Icon
        size={12}
        aria-hidden="true"
        style={spin ? { animation: 'spin 1s linear infinite' } : undefined}
      />
      {label}
    </span>
  )
}

export function TrustMeter({
  score,
  highThreshold = 90,
  warnThreshold = 70,
}: {
  score: number | null
  highThreshold?: number
  warnThreshold?: number
}) {
  if (score === null) {
    return <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Pending</span>
  }
  const color =
    score >= highThreshold
      ? 'var(--success)'
      : score >= warnThreshold
        ? 'var(--warning)'
        : 'var(--danger)'

  return (
    <span className="trust-pill" style={{ color }}>
      <span className="trust-track" aria-hidden="true">
        <span className="trust-fill" style={{ width: `${Math.max(0, Math.min(100, score))}%`, background: color }} />
      </span>
      {score}%
    </span>
  )
}

const FILE_KIND_META: Record<FileKind, { bg: string; color: string; label: string; Icon: typeof FileText }> = {
  pdf: { bg: 'var(--danger-soft)', color: 'var(--danger)', label: 'PDF', Icon: FileText },
  image: { bg: 'var(--shared-soft)', color: 'var(--shared)', label: 'IMG', Icon: FileImage },
  text: { bg: 'var(--bg-subtle)', color: 'var(--text-secondary)', label: 'TXT', Icon: FileText },
  csv: { bg: 'var(--success-soft)', color: 'var(--success)', label: 'CSV', Icon: FileSpreadsheet },
  spreadsheet: { bg: 'var(--success-soft)', color: 'var(--success)', label: 'XLSX', Icon: FileSpreadsheet },
}

export function FileKindIcon({ kind, size = 16 }: { kind: FileKind; size?: number }) {
  const { bg, color, Icon } = FILE_KIND_META[kind]
  return (
    <span className="file-icon-box" style={{ background: bg, color }} aria-hidden="true">
      <Icon size={size} />
    </span>
  )
}
