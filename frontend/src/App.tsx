import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ToastContainer } from './components/ToastContainer'
import { OverviewPage } from './pages/OverviewPage'
import { RegisterPage } from './pages/RegisterPage'
import { SettingsPage } from './pages/SettingsPage'
import { SignInPage } from './pages/SignInPage'
import { UploadPage } from './pages/UploadPage'
import { WorkspacePage } from './pages/WorkspacePage'

export function App() {
  return (
    <>
      <Routes>
        {/* Auth routes (standalone split layout) */}
        <Route path="/login" element={<SignInPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated app shell routes */}
        <Route element={<AppShell />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  )
}

export default App
