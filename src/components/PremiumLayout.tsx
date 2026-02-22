import { Outlet, useLocation, Link } from 'react-router-dom'
import { useBuild } from '../context/BuildContext'

function useStepFromPath() {
  const path = useLocation().pathname
  const match = path.match(/\/rb\/(\d{2})-[a-z]+/)
  return match ? parseInt(match[1], 10) : null
}

function useIsProofPage() {
  return useLocation().pathname === '/rb/proof'
}

export function PremiumLayout() {
  const stepFromPath = useStepFromPath()
  const isProof = useIsProofPage()

  if (isProof) {
    return (
      <div className="premium-layout proof-layout">
        <TopBar step={null} isProof />
        <main className="proof-main">
          <Outlet />
        </main>
        <ProofFooter />
      </div>
    )
  }

  const step = stepFromPath ?? 1

  return (
    <div className="premium-layout">
      <TopBar step={step} />
      <ContextHeader step={step} />
      <div className="workspace-row">
        <div className="main-workspace">
          <Outlet />
        </div>
        <BuildPanel step={step} />
      </div>
      <ProofFooter />
    </div>
  )
}

function TopBar({ step, isProof }: { step: number | null; isProof?: boolean }) {
  const { stepStatuses, isShipped } = useBuild()
  const status = step ? stepStatuses[step] : null

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <Link to="/" className="brand">AI Resume Builder</Link>
      </div>
      <div className="top-bar-center">
        {isProof ? (
          <span className="step-label">Project 3 — Proof & Submit</span>
        ) : (
          <span className="step-label">Project 3 — Step {step} of 8</span>
        )}
      </div>
      <div className="top-bar-right">
        <StatusBadge status={status} isProof={isProof} isShipped={isShipped} />
      </div>
    </header>
  )
}

function StatusBadge({ status, isProof, isShipped }: { status: string | null; isProof?: boolean; isShipped?: boolean }) {
  let label: string
  let cls: string
  if (isProof && isShipped) {
    label = 'Shipped'
    cls = 'status-badge status-shipped'
  } else if (isProof) {
    label = 'In Progress'
    cls = 'status-badge status-proof'
  } else {
    label = status === 'complete' ? 'Complete' : status === 'in_progress' ? 'In Progress' : 'Pending'
    cls = `status-badge status-${status ?? 'pending'}`
  }
  return <span className={cls}>{label}</span>
}

function ContextHeader({ step }: { step: number }) {
  const { steps } = useBuild()
  const current = steps.find((s) => s.id === step)
  return (
    <div className="context-header">
      <h2>{current?.label ?? `Step ${step}`}</h2>
    </div>
  )
}

function BuildPanel({ step }: { step: number }) {
  const { artifacts, setArtifact, setOutcome, hasArtifactForStep } = useBuild()
  const art = artifacts[step]

  const handleCopy = () => {
    if (art?.artifact) {
      navigator.clipboard.writeText(art.artifact)
    }
  }

  return (
    <aside className="build-panel">
      <div className="build-panel-inner">
        <label className="panel-label">Copy This Into Lovable</label>
        <textarea
          className="lovable-textarea"
          placeholder="Paste or type artifact content here..."
          value={art?.artifact ?? ''}
          onChange={(e) => setArtifact(step, e.target.value)}
          rows={12}
        />
        <div className="panel-actions">
          <button className="btn btn-secondary" onClick={handleCopy}>
            Copy
          </button>
          <a
            href="https://lovable.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            Build in Lovable
          </a>
        </div>
        <div className="outcome-row">
          <span className="outcome-label">Status:</span>
          <div className="outcome-buttons">
            <button
              className={`outcome-btn ${art?.outcome === 'worked' ? 'active' : ''}`}
              onClick={() => setOutcome(step, 'worked')}
            >
              It Worked
            </button>
            <button
              className={`outcome-btn ${art?.outcome === 'error' ? 'active' : ''}`}
              onClick={() => setOutcome(step, 'error')}
            >
              Error
            </button>
            <button
              className={`outcome-btn ${art?.outcome === 'screenshot' ? 'active' : ''}`}
              onClick={() => setOutcome(step, 'screenshot')}
            >
              Add Screenshot
            </button>
          </div>
        </div>
        <p className="gating-hint">
          {!hasArtifactForStep(step)
            ? 'Add artifact content to enable Next.'
            : art?.outcome !== 'worked'
              ? 'Mark "It Worked" to proceed.'
              : 'Ready to advance to next step.'}
        </p>
      </div>
    </aside>
  )
}

function ProofFooter() {
  return (
    <footer className="proof-footer">
      <Link to="/rb/proof" className="btn btn-footer">
        Go to Proof & Submit →
      </Link>
    </footer>
  )
}
