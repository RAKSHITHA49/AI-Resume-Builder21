import { useNavigate, useLocation } from 'react-router-dom'
import { useBuild } from '../context/BuildContext'

const STEP_META: Record<number, { title: string; slug: string }> = {
  1: { title: 'Problem', slug: '01-problem' },
  2: { title: 'Market', slug: '02-market' },
  3: { title: 'Architecture', slug: '03-architecture' },
  4: { title: 'HLD', slug: '04-hld' },
  5: { title: 'LLD', slug: '05-lld' },
  6: { title: 'Build', slug: '06-build' },
  7: { title: 'Test', slug: '07-test' },
  8: { title: 'Ship', slug: '08-ship' },
}

export function StepPage() {
  const { pathname } = useLocation()
  const nav = useNavigate()
  const { steps, canProceedFromStep, goNext, goPrev } = useBuild()

  const match = pathname.match(/\/rb\/(\d{2})-[a-z]+/)
  const stepNum = match ? parseInt(match[1], 10) : 1
  const meta = STEP_META[stepNum]
  const canNext = canProceedFromStep(stepNum)
  const isLast = stepNum === 8

  const handleNext = () => {
    if (!canNext && !isLast) return
    if (isLast) {
      nav('/rb/proof')
    } else {
      goNext(stepNum)
      const next = steps.find((s) => s.id === stepNum + 1)
      if (next) nav(`/rb/${next.slug}`)
    }
  }

  const handlePrev = () => {
    if (stepNum <= 1) return
    goPrev()
    const prev = steps.find((s) => s.id === stepNum - 1)
    if (prev) nav(`/rb/${prev.slug}`)
  }

  return (
    <div className="step-page">
      <div className="step-content">
        <p className="step-intro">
          Step {stepNum}: {meta?.title ?? 'Unknown'}
        </p>
        <p className="step-placeholder">
          Build artifact content will appear here. Use the panel on the right to paste into Lovable and mark completion.
        </p>
      </div>
      <div className="step-nav">
        <button
          className="btn btn-outline"
          onClick={handlePrev}
          disabled={stepNum <= 1}
        >
          ← Previous
        </button>
        <button
          className="btn btn-primary"
          onClick={handleNext}
          disabled={!canNext}
        >
          {isLast ? 'Finish → Proof' : 'Next →'}
        </button>
      </div>
    </div>
  )
}
