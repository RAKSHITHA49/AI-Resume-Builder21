import { useBuild, validateProofLinks } from '../context/BuildContext'

const CHECKLIST_LABELS = [
  'All form sections save to localStorage',
  'Live preview updates in real-time',
  'Template switching preserves data',
  'Color theme persists after refresh',
  'ATS score calculates correctly',
  'Score updates live on edit',
  'Export buttons work (copy/download)',
  'Empty states handled gracefully',
  'Mobile responsive layout works',
  'No console errors on any page',
]

export function BuildTrackProofPage() {
  const {
    steps,
    artifacts,
    stepStatuses,
    proofLinks,
    setProofLinks,
    checklistPassed,
    setChecklistItem,
    isShipped,
  } = useBuild()

  const linksValid = validateProofLinks(proofLinks)

  const buildFinalSubmission = () => {
    const lines = [
      '------------------------------------------',
      'AI Resume Builder — Final Submission',
      '',
      `Lovable Project: ${proofLinks.lovable}`,
      `GitHub Repository: ${proofLinks.github}`,
      `Live Deployment: ${proofLinks.deploy}`,
      '',
      'Core Capabilities:',
      '- Structured resume builder',
      '- Deterministic ATS scoring',
      '- Template switching',
      '- PDF export with clean formatting',
      '- Persistence + validation checklist',
      '------------------------------------------',
    ]
    return lines.join('\n')
  }

  const handleCopyFinal = async () => {
    try {
      await navigator.clipboard.writeText(buildFinalSubmission())
    } catch (_) {
      const ta = document.createElement('textarea')
      ta.value = buildFinalSubmission()
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
  }

  const getLinkError = (url: string) => {
    if (!url.trim()) return null
    try {
      const u = new URL(url.trim())
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'URL must use http or https'
    } catch {
      return 'Invalid URL format'
    }
    return null
  }

  const lovableError = getLinkError(proofLinks.lovable)
  const githubError = getLinkError(proofLinks.github)
  const deployError = getLinkError(proofLinks.deploy)

  return (
    <div className="rb-proof-page">
      <h1 className="rb-proof-title">Proof & Submit</h1>
      <p className="rb-proof-desc">Complete all 8 steps, pass the 10-item checklist, and provide proof links.</p>

      {/* A) Step Completion Overview */}
      <section className="rb-proof-section">
        <h3>Step Completion Overview</h3>
        <div className="rb-step-status-grid">
          {steps.map((s) => {
            const art = artifacts[s.id]
            const done = art?.outcome === 'worked'
            const status = stepStatuses[s.id]
            return (
              <div key={s.id} className={`rb-status-card ${done ? 'complete' : ''}`}>
                <span className="rb-status-num">Step {s.id}</span>
                <span className="rb-status-label">{s.label}</span>
                <span className="rb-status-dot" title={status ?? 'pending'}>
                  {done ? '✓' : '○'}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* B) Artifact Collection */}
      <section className="rb-proof-section">
        <h3>Artifact Collection</h3>
        <p className="rb-proof-hint">Required to mark Shipped. All links must be valid URLs (http/https).</p>
        <div className="rb-links-form">
          <label>
            Lovable Project Link
            <input
              type="url"
              placeholder="https://lovable.dev/projects/..."
              value={proofLinks.lovable}
              onChange={(e) => setProofLinks({ lovable: e.target.value })}
              className={lovableError ? 'input-invalid' : ''}
            />
            {lovableError && <span className="rb-link-error">{lovableError}</span>}
          </label>
          <label>
            GitHub Repository Link
            <input
              type="url"
              placeholder="https://github.com/..."
              value={proofLinks.github}
              onChange={(e) => setProofLinks({ github: e.target.value })}
              className={githubError ? 'input-invalid' : ''}
            />
            {githubError && <span className="rb-link-error">{githubError}</span>}
          </label>
          <label>
            Deployed URL
            <input
              type="url"
              placeholder="https://your-app.vercel.app"
              value={proofLinks.deploy}
              onChange={(e) => setProofLinks({ deploy: e.target.value })}
              className={deployError ? 'input-invalid' : ''}
            />
            {deployError && <span className="rb-link-error">{deployError}</span>}
          </label>
        </div>
      </section>

      {/* Checklist */}
      <section className="rb-proof-section">
        <h3>Checklist (10 Tests)</h3>
        <p className="rb-proof-hint">Mark each item when verified. All must pass to ship.</p>
        <ul className="rb-checklist-list">
          {CHECKLIST_LABELS.map((label, i) => (
            <li key={i} className="rb-checklist-item">
              <label>
                <input
                  type="checkbox"
                  checked={checklistPassed[i] ?? false}
                  onChange={(e) => setChecklistItem(i, e.target.checked)}
                />
                <span>{label}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      {/* Shipped confirmation */}
      {isShipped && (
        <div className="rb-shipped-banner">
          <p className="rb-shipped-message">Project 3 Shipped Successfully.</p>
        </div>
      )}

      {/* Final Submission Export */}
      <div className="rb-proof-actions">
        <button
          className="btn btn-primary btn-lg"
          onClick={handleCopyFinal}
        >
          Copy Final Submission
        </button>
      </div>

      {/* Status summary */}
      <div className="rb-proof-summary">
        <span>Status: {isShipped ? 'Shipped' : 'In Progress'}</span>
        {!isShipped && (
          <ul className="rb-proof-blockers">
            {steps.some((s) => artifacts[s.id]?.outcome !== 'worked') && (
              <li>Complete all 8 steps</li>
            )}
            {!checklistPassed.every(Boolean) && (
              <li>Pass all 10 checklist tests</li>
            )}
            {!linksValid && (
              <li>Provide all 3 valid proof links</li>
            )}
          </ul>
        )}
      </div>
    </div>
  )
}
