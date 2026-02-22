import { Navigate, useLocation } from 'react-router-dom'
import { useBuild } from '../context/BuildContext'

/**
 * Redirects to the first incomplete step if user tries to skip ahead.
 * No skipping steps - must complete each step before advancing.
 */
export function StepGuard({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  const { steps, canProceedFromStep } = useBuild()

  const match = pathname.match(/\/rb\/(\d{2})-[a-z]+/)
  if (!match) return <>{children}</>

  const targetStep = parseInt(match[1], 10)
  if (targetStep < 1 || targetStep > 8) return <>{children}</>

  // Find first incomplete step
  let firstIncomplete = 1
  for (let i = 1; i < targetStep; i++) {
    if (!canProceedFromStep(i)) {
      firstIncomplete = i
      break
    }
    firstIncomplete = i + 1
  }

  if (firstIncomplete < targetStep) {
    const redirect = steps.find((s) => s.id === firstIncomplete)
    if (redirect) {
      return <Navigate to={`/rb/${redirect.slug}`} replace /> 
    }
  }

  return <>{children}</>
}
