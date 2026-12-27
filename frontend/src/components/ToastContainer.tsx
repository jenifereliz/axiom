import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react'
import type { ToastTone } from '../context/contextObjects'
import { useToast } from '../context/hooks'

const TONE_ICON: Record<ToastTone, { Icon: typeof Info; color: string }> = {
  info: { Icon: Info, color: 'var(--accent)' },
  success: { Icon: CheckCircle2, color: 'var(--success)' },
  warning: { Icon: AlertTriangle, color: 'var(--warning)' },
  error: { Icon: AlertCircle, color: 'var(--danger)' },
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast()
  if (toasts.length === 0) return null

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const { Icon, color } = TONE_ICON[toast.tone]
        return (
          <div key={toast.id} className={`toast toast-${toast.tone}`}>
            <Icon size={16} color={color} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
