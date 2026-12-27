# Axiom Frontend Progress

Last updated: 2026-12-27

## Status Summary

- **Scope completed:** Initial 6 connected frontend pages built with mock services, shared UI components, light/dark/system theming, and responsive layout.
- **Backend untouched:** `backend/` was not modified; all data flows through mock services inside `frontend/src/services/` backed by `localStorage`.
- **Verification:** `npm run build` (`tsc -b && vite build`) and `npm run lint` (`eslint .`) both pass with 0 errors and 0 warnings.

---

## Packages Added

| Package | Version | Purpose |
|---|---|---|
| `lucide-react` | installed via npm | Crisp vector icons for files, folders, navigation, status badges, theme toggle, and access controls (as recommended in `README.md`). |

Existing starter packages reused: `react` (19), `react-dom` (19), `react-router-dom` (7), `@tanstack/react-query` (5), `typescript` (6), `vite` (8).

---

## Pages Added (`frontend/src/pages/`)

| Page | File | Route | Spec Ref | What's Built |
|---|---|---|---|---|
| Sign In | `SignInPage.tsx` | `/login` | #1 | Split branding + form layout, work email & password with visibility toggle, optional workspace invitation token field, demo owner quick entry, link to `/register`. |
| Registration | `RegisterPage.tsx` | `/register` | #1 | Full name, email, organization, account role (`owner` / `reviewer` / `viewer`), password + confirmation, optional invitation token, validation, link to `/login`. |
| Overview / Home | `OverviewPage.tsx` | `/` | #2 | KPI stat cards (documents done, needs review, sealed in vault, average trust score), recent documents table with search + status + trust threshold filters, tamper-evident activity feed preview, and prominent **Go to Workspace** + **Upload documents** buttons. |
| Upload | `UploadPage.tsx` | `/upload` | #3 | Multi-file drag-and-drop & file picker (PDF, images, TXT, CSV, XLSX), optional group label, destination folder picker, "mark as revised version" toggle + target selector, live overall & per-file progress bars advancing through pipeline stages (`Uploading → Type check → Preprocess → OCR & tables → Schema & rules → Verification → Forensics → Complete`), retry/remove controls, sample 3-file simulation button, and automatic registration into mock workspace storage. |
| Workspace | `WorkspacePage.tsx` | `/workspace` | Extends #2, #14, #17 | Google Drive-style vault browser with breadcrumb navigation, grid/list view toggle, folder & file search and sorting, Create New Folder modal (with color swatches), Add New File modal, rename/delete actions, and Share & Manage Access modal for both folders and files (role-based collaborator access, column/row access restriction rules, default sensitive field masking toggle, expiring share link generation/copy/revoke). |
| Settings | `SettingsPage.tsx` | `/settings` | #19 | Tabbed settings covering: **Profile & Password** (profile editing + mock password update), **Display, Currency & Units** (light/dark/system theme toggle via `document.documentElement.dataset.theme`, currency `INR/USD/EUR/GBP/JPY`, date format, distance `km/m`, weight `kg/lbs`), **Trust & Masking** (trust thresholds, rule tolerance %, sensitive masking regex toggles), and **Notifications** (6 event switches). |

---

## Shared Components Added (`frontend/src/components/`)

| Component | File | Purpose |
|---|---|---|
| AppShell | `AppShell.tsx` | Authenticated layout shell combining responsive `Sidebar`, `Navbar`, and `<Outlet />`. |
| Sidebar | `Sidebar.tsx` | Brand mark, primary navigation links (`/`, `/workspace`, `/upload`, `/settings`), upcoming spec module placeholders (`Soon`), and encrypted vault status card. |
| Navbar | `Navbar.tsx` | Mobile menu trigger, active page title, quick theme toggle, notification bell dropdown (unread count + mark all read), and user avatar menu (role badge, links to Settings, Sign In, Registration, Sign out). |
| AuthBrandPanel | `AuthBrandPanel.tsx` | Shared left-side feature/branding panel used by `SignInPage` and `RegisterPage`. |
| StatCard | `StatCard.tsx` | Reusable KPI summary card for Overview metrics. |
| StatusBadge / TrustMeter / FileKindIcon | `StatusBadge.tsx` | Document status pill (`processing`, `needs_review`, `verified`, `sealed`, `shared`), trust-score progress pill colored by user thresholds, and file-type icon badges. |
| RoleBadge | `RoleBadge.tsx` | Role indicator (`Owner`, `Reviewer`, `Viewer`). |
| Modal | `Modal.tsx` | Accessible reusable dialog shell with backdrop close and Escape key handling. |
| NewFolderModal | `NewFolderModal.tsx` | Folder creation dialog with name validation and color swatch picker. |
| AddFileModal | `AddFileModal.tsx` | Quick single-file addition modal targeting the current Workspace folder (with shortcut link to `/upload`). |
| AccessModal | `AccessModal.tsx` | Share & Manage Access modal for folders/files: add/remove collaborators, change roles, configure per-user column restrictions & row filters, toggle sensitive masking, and generate/copy/revoke expiring links. |
| EmptyState | `EmptyState.tsx` | Consistent empty-state block with icon, title, description, and CTA slot. |
| ToastContainer | `ToastContainer.tsx` | Toast notification stack wired to `ToastContext`. |

---

## Contexts & Services Added

### Contexts (`frontend/src/context/`)
- `contextObjects.ts` — Shared React context objects and TypeScript interfaces (kept separate for Vite fast-refresh compatibility).
- `hooks.ts` — Typed consumer hooks (`useAuth`, `usePreferences`, `useToast`).
- `AuthContext.tsx` — Manages mock session state (`login`, `register`, `logout`, `updateProfile`, `continueAsDemo`).
- `PreferencesContext.tsx` — Persists preferences and applies `document.documentElement.dataset.theme` (`'light' | 'dark'`, deleted for `'system'`).
- `ToastContext.tsx` — Lightweight transient toast queue.

### Services (`frontend/src/services/`)
- `api.ts` — **Unchanged** starter `apiFetch` helper pointing at `/api`.
- `mockData.ts` — Seed users, folders, 9 realistic sample documents across all statuses, activity feed, initial access configs, notifications, and default preferences.
- `authService.ts` — Mock login, register, profile update, password change, logout, and session persistence (`axiom_mock_session_v1`, `axiom_mock_users_v1`).
- `documentService.ts` — Document/activity persistence (`axiom_mock_documents_v1`, `axiom_mock_activity_v1`), overview KPI computation, upload stage definitions, and formatting helpers.
- `workspaceService.ts` — Folder CRUD, rename/delete helpers, breadcrumb builder, and access-policy persistence (`axiom_mock_folders_v1`, `axiom_mock_access_v1`).
- `settingsService.ts` — Preferences persistence (`axiom_mock_preferences_v1`) and DOM theme application helper.

---

## Mock Data Shapes (`frontend/src/types/index.ts`)

Core TypeScript interfaces exported for future API integration:
- `User`, `AuthSession`, `LoginPayload`, `RegisterPayload`, `UserRole` (`'owner' | 'reviewer' | 'viewer'`)
- `DocumentItem`, `DocumentStatus` (`'processing' | 'needs_review' | 'verified' | 'sealed' | 'shared'`), `FileKind`
- `OverviewStats`, `ActivityEvent`, `NotificationItem`
- `UploadTaskItem`, `UploadStageKey` (`uploading`, `type_detection`, `preprocessing`, `extraction`, `discovery`, `verification`, `forensics`, `done`, `error`)
- `WorkspaceFolder`, `ResourceAccessConfig`, `AccessCollaborator`, `ShareLink`
- `UserPreferences`, `ThemeMode`, `CurrencyCode`, `DistanceUnit` (`'km' | 'm'`), `WeightUnit` (`'kg' | 'lbs'`), `MaskingPattern`, `NotificationPrefs`

---

## Backend APIs Needed Later (FastAPI Contract Checklist)

When the backend is ready, replace the mock functions inside `frontend/src/services/` with `apiFetch` / multipart calls:

### Auth & Profile
- `POST /api/auth/login` → `{ email, password, invite_token? }` → `{ user, access_token, expires_at }`
- `POST /api/auth/register` → `{ name, email, password, organization?, role?, invite_token? }` → `{ user, access_token, expires_at }`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PATCH /api/users/me` → `{ name, email, organization, title }`
- `POST /api/users/me/password` → `{ current_password, new_password }` (Argon2 hashing)

### Overview & Documents
- `GET /api/overview/stats` → `OverviewStats`
- `GET /api/documents?q=&status=&trust=&folder_id=` → `DocumentItem[]`
- `GET /api/activity?limit=` → `ActivityEvent[]`
- `GET /api/notifications` & `POST /api/notifications/read-all`

### Upload & Pipeline
- `POST /api/documents/upload` (multipart/form-data: `files[]`, `folder_id?`, `group_label?`, `revision_of_document_id?`) → job/document IDs
- `GET /api/documents/{id}/status` or SSE/WebSocket `/api/uploads/{job_id}/events` → real progress + pipeline stage updates (`type_detection`, `preprocessing`, `extraction`, `discovery`, `verification`, `forensics`, `done`, `error`)
- `POST /api/documents/{id}/retry`

### Workspace & Access Management
- `GET /api/workspace/folders?parent_id=` / `POST /api/workspace/folders` / `PATCH /api/workspace/folders/{id}` / `DELETE /api/workspace/folders/{id}`
- `PATCH /api/documents/{id}` (rename/move) / `DELETE /api/documents/{id}`
- `GET /api/resources/{type}/{id}/access` → `ResourceAccessConfig`
- `PUT /api/resources/{type}/{id}/access` → visibility, default masking, collaborators with `role`, `column_restriction`, `allowed_columns`, `row_filter`, `mask_sensitive_fields`
- `POST /api/resources/{type}/{id}/share-links` → `{ role, expires_in_days, mask_sensitive_fields }` → `ShareLink`
- `POST /api/share-links/{link_id}/revoke`

### Settings
- `GET /api/settings/preferences` → `UserPreferences`
- `PUT /api/settings/preferences` → `UserPreferences`

---

## Assumptions & Open Questions

1. **Seeded demo session on first load:** `AuthProvider` automatically seeds a demo owner session (`Priya Nair`) so all 6 pages are directly reachable on initial load. Clicking **Sign out** redirects to `/login`. Once FastAPI JWT/cookie auth lands, add a `RequireAuth` route wrapper around `<AppShell />`.
2. **Upload progress simulation:** Upload bars currently simulate HTTP upload + backend pipeline stages using client timers. Swap in `XMLHttpRequest` / `fetch` upload progress plus FastAPI SSE/polling when the backend endpoint is ready.
3. **Simulated sample uploads & folder deletion:** The Upload page includes a helper button ("Simulate 3 sample uploads") for quick testing without local files. Deleting a folder in mock Workspace cascades to its child folders/documents inside `localStorage`.
4. **Open question — Role creation at Registration:** Currently Registration lets a user pick `owner`, `reviewer`, or `viewer` for testing convenience. Confirm whether production should default all self-registered users to `owner` (of their own workspace) and only assign `reviewer`/`viewer` via invitation token.
5. **Open question — Workspace vs. `/shared`:** Access management is currently integrated inside the Workspace modal (`AccessModal`). Later, confirm if you want a dedicated `/shared` page (spec #17) that aggregates all resources shared with/by the user.
6. **Open question — Currency & unit conversion:** Settings stores `currency`, `distanceUnit` (`km`/`m`), and `weightUnit` (`kg`/`lbs`) preferences; confirm whether frontend should also format/convert mock table values later or rely on backend standardization.

---

## What Is Done vs. What Is Next

### Done
- [x] Project spec & README reviewed
- [x] `lucide-react` installed
- [x] Shared TypeScript domain types in `frontend/src/types/index.ts`
- [x] Mock data & `localStorage`-backed services in `frontend/src/services/`
- [x] Light / dark / system CSS token system using `document.documentElement.dataset.theme`
- [x] 13 reusable shared components in `frontend/src/components/`
- [x] All 6 initial pages built and connected with `react-router-dom`
- [x] `frontend/PROGRESS.md` created and updated
- [x] `npm run build` and `npm run lint` verified with 0 errors and 0 warnings

### Next
- [ ] Connect `authService`, `documentService`, `workspaceService`, and `settingsService` to FastAPI endpoints as they become available
- [ ] Add `RequireAuth` route guard and token refresh handling
- [ ] Build next spec pages in flow order:
  - Structure & Schema Review (`/documents/:id/structure`)
  - Discovered Rules (`/documents/:id/rules`)
  - Verification Review (`/documents/:id/review`) + Source Viewer side panel
  - Authenticity Report (`/documents/:id/authenticity`)
  - Compare Documents (`/compare`)
  - Plotly Dashboard (`/documents/:id/dashboard`)
  - What-If Simulator (`/documents/:id/simulate`)
  - Reliability Report, Export Centre, Seal & Share, Collaboration, Seal Verification, Shared Management, and Audit Log
- [ ] Add role-aware UI guards (hide/disable owner-only actions for `reviewer`/`viewer` roles)
- [ ] Reset helper or seed toggle if needed for QA testing
