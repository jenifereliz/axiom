import { Eye, ShieldCheck, UserCheck } from 'lucide-react'
import type { UserRole } from '../types'

const ROLE_META: Record<UserRole, { label: string; className: string; Icon: typeof ShieldCheck }> = {
  owner: { label: 'Owner', className: 'badge badge-sealed', Icon: ShieldCheck },
  reviewer: { label: 'Reviewer', className: 'badge badge-accent', Icon: UserCheck },
  viewer: { label: 'Viewer', className: 'badge badge-neutral', Icon: Eye },
}

export function RoleBadge({ role }: { role: UserRole }) {
  const { label, className, Icon } = ROLE_META[role]
  return (
    <span className={className}>
      <Icon size={12} aria-hidden="true" />
      {label}
    </span>
  )
}
