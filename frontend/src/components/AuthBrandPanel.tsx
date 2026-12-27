import { FileCheck2, Lock, ScanSearch, ShieldCheck } from 'lucide-react'

export function AuthBrandPanel() {
  return (
    <aside className="auth-brand-panel" aria-label="About Axiom">
      <div className="auth-brand-content" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <span className="brand-mark" aria-hidden="true">
          <ShieldCheck size={17} />
        </span>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>Axiom</div>
          <div style={{ fontSize: 11.5, color: 'rgba(241,245,249,0.68)' }}>
            Self-Verifying Document Intelligence
          </div>
        </div>
      </div>

      <div className="auth-brand-content">
        <h1 className="auth-headline">
          Verify every figure before a decision relies on it.
        </h1>
        <p className="auth-lead">
          Transform PDFs, scans, images, and raw exports into audited datasets with cell-level trust
          scoring, authenticity forensics, and role-based encrypted sharing.
        </p>

        <div className="auth-feature-list">
          <div className="auth-feature">
            <span className="auth-feature-icon" aria-hidden="true">
              <FileCheck2 size={16} />
            </span>
            <div>
              <strong style={{ display: 'block', color: '#fff', fontWeight: 600 }}>
                Arithmetic &amp; Rule Discovery
              </strong>
              <span style={{ color: 'rgba(241,245,249,0.72)' }}>
                Automatically detects totals, formulas, and OCR errors with zero templates.
              </span>
            </div>
          </div>

          <div className="auth-feature">
            <span className="auth-feature-icon" aria-hidden="true">
              <ScanSearch size={16} />
            </span>
            <div>
              <strong style={{ display: 'block', color: '#fff', fontWeight: 600 }}>
                Document Authenticity Forensics
              </strong>
              <span style={{ color: 'rgba(241,245,249,0.72)' }}>
                Flags compression edits, copy-move stamps, revisions, and font mismatches.
              </span>
            </div>
          </div>

          <div className="auth-feature">
            <span className="auth-feature-icon" aria-hidden="true">
              <Lock size={16} />
            </span>
            <div>
              <strong style={{ display: 'block', color: '#fff', fontWeight: 600 }}>
                Secure Collaboration Vault
              </strong>
              <span style={{ color: 'rgba(241,245,249,0.72)' }}>
                SHA-256 sealed versions, column/row permissions, masking, and expiring links.
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-brand-foot">
        <span>Frontend Preview · Mock Data Mode</span>
        <span>AES-256-GCM · SHA-256</span>
      </div>
    </aside>
  )
}
