import type {
  AccessCollaborator,
  DocumentItem,
  ResourceAccessConfig,
  ResourceType,
  ShareLink,
  User,
  UserRole,
  WorkspaceFolder,
} from '../types'
import { appendActivity, loadDocuments, registerUploadedDocument, saveDocuments } from './documentService'
import { INITIAL_ACCESS_MAP, INITIAL_FOLDERS } from './mockData'

const FOLDERS_KEY = 'axiom_mock_folders_v1'
const ACCESS_KEY = 'axiom_mock_access_v1'

export function loadFolders(): WorkspaceFolder[] {
  try {
    const raw = localStorage.getItem(FOLDERS_KEY)
    if (raw) return JSON.parse(raw) as WorkspaceFolder[]
  } catch {
    // ignore storage errors
  }
  return INITIAL_FOLDERS
}

function saveFolders(folders: WorkspaceFolder[]) {
  try {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders))
  } catch {
    // ignore storage errors
  }
}

function loadAccessMap(): Record<string, ResourceAccessConfig> {
  try {
    const raw = localStorage.getItem(ACCESS_KEY)
    if (raw) return JSON.parse(raw) as Record<string, ResourceAccessConfig>
  } catch {
    // ignore storage errors
  }
  return INITIAL_ACCESS_MAP
}

function saveAccessMap(map: Record<string, ResourceAccessConfig>) {
  try {
    localStorage.setItem(ACCESS_KEY, JSON.stringify(map))
  } catch {
    // ignore storage errors
  }
}

export function createFolder(
  name: string,
  parentId: string | null,
  color: string,
  owner: User,
): WorkspaceFolder {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Folder name is required.')
  const now = new Date().toISOString()
  const folder: WorkspaceFolder = {
    id: `fld-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: trimmed,
    parentId,
    color,
    ownerId: owner.id,
    ownerName: owner.name,
    sharedWithCount: 0,
    updatedAt: now,
    createdAt: now,
  }
  const folders = [folder, ...loadFolders()]
  saveFolders(folders)
  appendActivity({
    type: 'folder_created',
    actorName: owner.name,
    actorRole: owner.role,
    message: `created folder "${trimmed}" in Workspace.`,
  })
  return folder
}

export function renameFolder(folderId: string, newName: string): WorkspaceFolder[] {
  const trimmed = newName.trim()
  if (!trimmed) throw new Error('Folder name cannot be empty.')
  const next = loadFolders().map((f) =>
    f.id === folderId ? { ...f, name: trimmed, updatedAt: new Date().toISOString() } : f,
  )
  saveFolders(next)
  return next
}

export function deleteFolder(folderId: string): { folders: WorkspaceFolder[]; documents: DocumentItem[] } {
  const allFolders = loadFolders()
  const toDelete = new Set<string>([folderId])
  let added = true
  while (added) {
    added = false
    for (const f of allFolders) {
      if (f.parentId && toDelete.has(f.parentId) && !toDelete.has(f.id)) {
        toDelete.add(f.id)
        added = true
      }
    }
  }
  const folders = allFolders.filter((f) => !toDelete.has(f.id))
  const documents = loadDocuments().filter((d) => !d.folderId || !toDelete.has(d.folderId))
  saveFolders(folders)
  saveDocuments(documents)
  return { folders, documents }
}

export function deleteDocument(docId: string): DocumentItem[] {
  const docs = loadDocuments().filter((d) => d.id !== docId)
  saveDocuments(docs)
  return docs
}

export function renameDocument(docId: string, newName: string): DocumentItem[] {
  const trimmed = newName.trim()
  if (!trimmed) throw new Error('File name cannot be empty.')
  const docs = loadDocuments().map((d) =>
    d.id === docId ? { ...d, name: trimmed, updatedAt: new Date().toISOString() } : d,
  )
  saveDocuments(docs)
  return docs
}

export function addFileToWorkspace(input: {
  name: string
  sizeBytes: number
  folderId: string | null
  groupLabel?: string
  owner: User
}): DocumentItem {
  return registerUploadedDocument({
    name: input.name,
    folderId: input.folderId,
    sizeBytes: input.sizeBytes,
    groupLabel: input.groupLabel,
    owner: input.owner,
  })
}

export function getResourceAccess(
  resourceId: string,
  resourceType: ResourceType,
  resourceName: string,
  owner: User,
  sealHash?: string | null,
): ResourceAccessConfig {
  const map = loadAccessMap()
  if (map[resourceId]) return map[resourceId]

  const fallback: ResourceAccessConfig = {
    resourceId,
    resourceType,
    resourceName,
    visibility: 'private',
    maskSensitiveByDefault: true,
    detectedSensitiveFields: ['Account Number', 'Tax ID'],
    availableColumns: ['Item', 'Date', 'Quantity', 'Unit Price', 'Amount', 'Account Number', 'Tax ID'],
    sealHash: sealHash ?? null,
    collaborators: [
      {
        id: `col-${resourceId}-owner`,
        userId: owner.id,
        name: owner.name,
        email: owner.email,
        role: 'owner',
        grantedAt: new Date().toISOString(),
        grantedBy: 'System',
        columnRestriction: 'all',
        allowedColumns: [],
        rowFilter: null,
        maskSensitiveFields: false,
      },
    ],
    shareLinks: [],
  }
  map[resourceId] = fallback
  saveAccessMap(map)
  return fallback
}

function syncSharedCount(resourceId: string, resourceType: ResourceType, collaborators: AccessCollaborator[]) {
  const count = Math.max(0, collaborators.filter((c) => c.role !== 'owner').length)
  if (resourceType === 'folder') {
    const folders = loadFolders().map((f) => (f.id === resourceId ? { ...f, sharedWithCount: count } : f))
    saveFolders(folders)
  } else {
    const docs = loadDocuments().map((d) => (d.id === resourceId ? { ...d, sharedWithCount: count } : d))
    saveDocuments(docs)
  }
}

export function saveResourceAccess(config: ResourceAccessConfig, actor: User): ResourceAccessConfig {
  const map = loadAccessMap()
  map[config.resourceId] = config
  saveAccessMap(map)
  syncSharedCount(config.resourceId, config.resourceType, config.collaborators)
  appendActivity({
    type: 'access_updated',
    actorName: actor.name,
    actorRole: actor.role,
    documentId: config.resourceType === 'document' ? config.resourceId : undefined,
    documentName: config.resourceName,
    message: `updated access permissions for "${config.resourceName}".`,
  })
  return config
}

export function createShareLinkObject(
  role: Exclude<UserRole, 'owner'>,
  expiryDays: number,
  maskSensitiveFields: boolean,
): ShareLink {
  const token = `ax_lnk_${Math.random().toString(36).slice(2, 10)}`
  const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000).toISOString()
  return {
    id: `lnk-${Date.now()}`,
    token,
    url: `https://vault.axiom.local/verify?token=${token}`,
    role,
    expiresAt,
    createdAt: new Date().toISOString(),
    maskSensitiveFields,
    revoked: false,
    views: 0,
  }
}

export function getFolderBreadcrumbs(folders: WorkspaceFolder[], currentFolderId: string | null): WorkspaceFolder[] {
  const trail: WorkspaceFolder[] = []
  let cursor = currentFolderId
  const guard = new Set<string>()
  while (cursor && !guard.has(cursor)) {
    guard.add(cursor)
    const found = folders.find((f) => f.id === cursor)
    if (!found) break
    trail.unshift(found)
    cursor = found.parentId
  }
  return trail
}
