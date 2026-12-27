export type UserRole = 'owner' | 'reviewer' | 'viewer'

export type DocumentStatus =
  | 'processing'
  | 'needs_review'
  | 'verified'
  | 'sealed'
  | 'shared'

export type FileKind = 'pdf' | 'image' | 'text' | 'spreadsheet' | 'csv'

export type ThemeMode = 'light' | 'dark' | 'system'

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY'

export type DistanceUnit = 'km' | 'm'

export type WeightUnit = 'kg' | 'lbs'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  organization: string
  title: string
  avatarColor: string
  createdAt: string
}

export interface AuthSession {
  user: User
  token: string
  expiresAt: string
  isDemo: boolean
}

export interface LoginPayload {
  email: string
  password: string
  inviteToken?: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  organization?: string
  role?: UserRole
  inviteToken?: string
}

export interface DocumentItem {
  id: string
  name: string
  folderId: string | null
  kind: FileKind
  sizeBytes: number
  pages: number
  status: DocumentStatus
  trustScore: number | null // 0-100
  authenticityScore: number | null // 0-100
  ownerId: string
  ownerName: string
  version: number
  sealHash: string | null
  groupLabel: string | null
  flaggedCells: number
  rulesPassed: number
  rulesTotal: number
  sharedWithCount: number
  maskedFields: string[]
  updatedAt: string
  createdAt: string
}

export interface ActivityEvent {
  id: string
  type: 'upload' | 'verified' | 'sealed' | 'shared' | 'flagged' | 'comment' | 'access_updated' | 'folder_created'
  actorName: string
  actorRole: UserRole
  documentId?: string
  documentName?: string
  message: string
  timestamp: string
}

export interface OverviewStats {
  totalDocuments: number
  documentsDone: number // verified + sealed
  needsReview: number
  sealedCount: number
  sharedCount: number
  averageTrustScore: number
}

export type UploadStageKey =
  | 'uploading'
  | 'type_detection'
  | 'preprocessing'
  | 'extraction'
  | 'discovery'
  | 'verification'
  | 'forensics'
  | 'done'
  | 'error'

export interface UploadTaskItem {
  localId: string
  fileName: string
  fileSize: number
  mimeType: string
  progress: number // 0-100
  stage: UploadStageKey
  groupLabel: string
  isRevision: boolean
  revisionOfDocumentId: string | null
  errorMessage: string | null
  documentId: string | null
  startedAt: string
}

export interface WorkspaceFolder {
  id: string
  name: string
  parentId: string | null
  color: string
  ownerId: string
  ownerName: string
  sharedWithCount: number
  itemCount?: number
  updatedAt: string
  createdAt: string
}

export type ResourceType = 'folder' | 'document'

export interface AccessCollaborator {
  id: string
  userId?: string
  name: string
  email: string
  role: UserRole
  grantedAt: string
  grantedBy: string
  columnRestriction: 'all' | 'selected'
  allowedColumns: string[]
  rowFilter: string | null
  maskSensitiveFields: boolean
}

export interface ShareLink {
  id: string
  url: string
  token: string
  role: Exclude<UserRole, 'owner'>
  expiresAt: string
  createdAt: string
  maskSensitiveFields: boolean
  revoked: boolean
  views: number
}

export interface ResourceAccessConfig {
  resourceId: string
  resourceType: ResourceType
  resourceName: string
  visibility: 'private' | 'restricted' | 'link_view'
  maskSensitiveByDefault: boolean
  detectedSensitiveFields: string[]
  availableColumns: string[]
  collaborators: AccessCollaborator[]
  shareLinks: ShareLink[]
  sealHash?: string | null
}

export interface MaskingPattern {
  id: string
  label: string
  pattern: string
  enabled: boolean
}

export interface NotificationPrefs {
  flaggedCells: boolean
  forensicAlerts: boolean
  sharedAccessChanges: boolean
  correctionApprovals: boolean
  sealIntegrityAlerts: boolean
  weeklyDigest: boolean
}

export interface UserPreferences {
  theme: ThemeMode
  currency: CurrencyCode
  distanceUnit: DistanceUnit
  weightUnit: WeightUnit
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
  trustThresholdHigh: number // e.g. 90
  trustThresholdWarn: number // e.g. 70
  ruleTolerancePercent: number // e.g. 0.5
  autoMaskSensitive: boolean
  maskingPatterns: MaskingPattern[]
  notifications: NotificationPrefs
}

export interface NotificationItem {
  id: string
  title: string
  detail: string
  timestamp: string
  read: boolean
  severity: 'info' | 'warning' | 'success'
  route?: string
}
