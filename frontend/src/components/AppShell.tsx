import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { loadDocuments } from '../services/documentService'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const docCount = loadDocuments().length

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} documentCount={docCount} />
      <div className="app-main">
        <Navbar onOpenMenu={() => setSidebarOpen(true)} />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
