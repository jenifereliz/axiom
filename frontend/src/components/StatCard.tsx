import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  hint: string
  icon: ReactNode
  tone?: 'accent' | 'success' | 'warning' | 'sealed' | 'shared'
}

const TONE_STYLES = {
  accent: { background: 'var(--accent-soft)', color: 'var(--accent)' },
  success: { background: 'var(--success-soft)', color: 'var(--success)' },
  warning: { background: 'var(--warning-soft)', color: 'var(--warning)' },
  sealed: { background: 'var(--sealed-soft)', color: 'var(--sealed)' },
  shared: { background: 'var(--shared-soft)', color: 'var(--shared)' },
}

export function StatCard({ label, value, hint, icon, tone = 'accent' }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" style={TONE_STYLES[tone]} aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-hint">{hint}</div>
    </div>
  )
}
