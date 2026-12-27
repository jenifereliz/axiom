import type {
  ActivityEvent,
  DocumentItem,
  FileKind,
  NotificationItem,
  OverviewStats,
  UploadStageKey,
  User,
} from '../types'
import { INITIAL_ACTIVITY, INITIAL_DOCUMENTS, INITIAL_NOTIFICATIONS } from './mockData'

const DOCS_KEY = 'axiom_mock_documents_v1'
const ACTIVITY_KEY = 'axiom_mock_activity_v1'

export function inferFileKind(fileName: string): FileKind {
  const lower = fileName.toLowerCase()
  if (lower.endsWith('.pdf')) return 'pdf'
  if (/\.(png|jpg|jpeg|webp|tif|tiff|bmp)$/.test(lower)) return 'image'
  if (/\.(xlsx|xls|ods)$/.test(lower)) return 'spreadsheet'
  if (lower.endsWith('.csv')) return 'csv'
  return 'text'
}

export function loadDocuments(): DocumentItem[] {
  try {
    const raw = localStorage.getItem(DOCS_KEY)
    if (raw) return JSON.parse(raw) as DocumentItem[]
  } catch {
    // ignore storage errors
  }
  return INITIAL_DOCUMENTS
}

export function saveDocuments(docs: DocumentItem[]) {
  try {
    localStorage.setItem(DOCS_KEY, JSON.stringify(docs))
  } catch {
    // ignore storage errors
  }
}

export function loadActivity(): ActivityEvent[] {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    if (raw) return JSON.parse(raw) as ActivityEvent[]
  } catch {
    // ignore storage errors
  }
  return INITIAL_ACTIVITY
}

export function appendActivity(event: Omit<ActivityEvent, 'id' | 'timestamp'>): ActivityEvent {
  const next: ActivityEvent = {
    ...event,
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  }
  const list = [next, ...loadActivity()].slice(0, 25)
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(list))
  } catch {
    // ignore storage errors
  }
  return next
}

export function loadNotifications(): NotificationItem[] {
  return INITIAL_NOTIFICATIONS
}

export function computeOverviewStats(docs: DocumentItem[]): OverviewStats {
  const verifiedOrSealed = docs.filter((d) => d.status === 'verified' || d.status === 'sealed' || d.status === 'shared')
  const scored = docs.filter((d) => d.trustScore !== null)
  const averageTrustScore =
    scored.length > 0
      ? Math.round(scored.reduce((acc, d) => acc + (d.trustScore ?? 0), 0) / scored.length)
      : 0

  return {
    totalDocuments: docs.length,
    documentsDone: verifiedOrSealed.length,
    needsReview: docs.filter((d) => d.status === 'needs_review').length,
    sealedCount: docs.filter((d) => d.status === 'sealed').length,
    sharedCount: docs.filter((d) => d.sharedWithCount > 0).length,
    averageTrustScore,
  }
}

export interface AddDocumentInput {
  name: string
  folderId: string | null
  sizeBytes: number
  owner: User
  groupLabel?: string
  isRevision?: boolean
  revisionOfDocumentId?: string | null
}

export function registerUploadedDocument(input: AddDocumentInput): DocumentItem {
  const docs = loadDocuments()
  const now = new Date().toISOString()
  const baseTrust = Math.floor(86 + Math.random() * 12)
  const needsReview = baseTrust < 90
  const doc: DocumentItem = {
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: input.name,
    folderId: input.folderId,
    kind: inferFileKind(input.name),
    sizeBytes: input.sizeBytes,
    pages: inferFileKind(input.name) === 'pdf' ? Math.max(1, Math.round(input.sizeBytes / 240_000)) : 1,
    status: needsReview ? 'needs_review' : 'verified',
    trustScore: baseTrust,
    authenticityScore: Math.floor(92 + Math.random() * 8),
    ownerId: input.owner.id,
    ownerName: input.owner.name,
    version: input.isRevision ? 2 : 1,
    sealHash: null,
    groupLabel: input.groupLabel?.trim() || null,
    flaggedCells: needsReview ? Math.floor(1 + Math.random() * 3) : 0,
    rulesPassed: needsReview ? 6 : 9,
    rulesTotal: needsReview ? 8 : 9,
    sharedWithCount: 0,
    maskedFields: ['Account Number'],
    updatedAt: now,
    createdAt: now,
  }
  saveDocuments([doc, ...docs])
  appendActivity({
    type: 'upload',
    actorName: input.owner.name,
    actorRole: input.owner.role,
    documentId: doc.id,
    documentName: doc.name,
    message: input.isRevision
      ? 'uploaded a revised version and completed extraction & checks.'
      : 'uploaded and processed document through verification & forensics.',
  })
  return doc
}

export const UPLOAD_STAGE_SEQUENCE: { key: UploadStageKey; label: string; minProgress: number }[] = [
  { key: 'uploading', label: 'Uploading', minProgress: 0 },
  { key: 'type_detection', label: 'Type check', minProgress: 25 },
  { key: 'preprocessing', label: 'Preprocess', minProgress: 42 },
  { key: 'extraction', label: 'OCR & tables', minProgress: 58 },
  { key: 'discovery', label: 'Schema & rules', minProgress: 74 },
  { key: 'verification', label: 'Verification', minProgress: 86 },
  { key: 'forensics', label: 'Forensics', minProgress: 94 },
  { key: 'done', label: 'Complete', minProgress: 100 },
]

export function stageForProgress(progress: number): UploadStageKey {
  if (progress >= 100) return 'done'
  for (let i = UPLOAD_STAGE_SEQUENCE.length - 1; i >= 0; i--) {
    if (progress >= UPLOAD_STAGE_SEQUENCE[i].minProgress) {
      return UPLOAD_STAGE_SEQUENCE[i].key
    }
  }
  return 'uploading'
}

export function fileKindLabel(kind: FileKind): string {
  switch (kind) {
    case 'pdf':
      return 'PDF'
    case 'image':
      return 'IMG'
    case 'csv':
      return 'CSV'
    case 'spreadsheet':
      return 'XLSX'
    case 'text':
      return 'TXT'
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)))
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60_000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
