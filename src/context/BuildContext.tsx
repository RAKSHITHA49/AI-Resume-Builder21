import React, { createContext, useContext, useState, useCallback } from 'react'

const STORAGE_PREFIX = 'rb_step_'
const STORAGE_ARTIFACT_SUFFIX = '_artifact'
const STORAGE_OUTCOME_SUFFIX = '_outcome'
const STORAGE_FINAL_SUBMISSION = 'rb_final_submission'
const STORAGE_CHECKLIST = 'rb_checklist'

export type StepStatus = 'pending' | 'in_progress' | 'complete'
export type BuildOutcome = 'none' | 'worked' | 'error' | 'screenshot'

export interface StepArtifact {
  step: number
  artifact: string
  outcome: BuildOutcome
}

export interface ProofLinks {
  lovable: string
  github: string
  deploy: string
}

export interface BuildState {
  currentStep: number
  stepStatuses: Record<number, StepStatus>
  artifacts: Record<number, StepArtifact>
  proofLinks: ProofLinks
  checklistPassed: boolean[]
}

const CHECKLIST_ITEMS = 10

const STEPS = [
  { id: 1, slug: '01-problem', label: 'Problem' },
  { id: 2, slug: '02-market', label: 'Market' },
  { id: 3, slug: '03-architecture', label: 'Architecture' },
  { id: 4, slug: '04-hld', label: 'HLD' },
  { id: 5, slug: '05-lld', label: 'LLD' },
  { id: 6, slug: '06-build', label: 'Build' },
  { id: 7, slug: '07-test', label: 'Test' },
  { id: 8, slug: '08-ship', label: 'Ship' },
]

const initialArtifacts: Record<number, StepArtifact> = {}
for (let i = 1; i <= 8; i++) {
  initialArtifacts[i] = {
    step: i,
    artifact: '',
    outcome: 'none',
  }
}

const initialStatuses: Record<number, StepStatus> = {}
for (let i = 1; i <= 8; i++) {
  initialStatuses[i] = i === 1 ? 'in_progress' : 'pending'
}

function isValidUrl(s: string): boolean {
  if (!s?.trim()) return false
  try {
    const u = new URL(s.trim())
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function validateProofLinks(links: ProofLinks): boolean {
  return (
    isValidUrl(links.lovable) &&
    isValidUrl(links.github) &&
    isValidUrl(links.deploy)
  )
}

function allStepsComplete(artifacts: Record<number, StepArtifact>): boolean {
  for (let i = 1; i <= 8; i++) {
    if (artifacts[i]?.outcome !== 'worked') return false
  }
  return true
}

function allChecklistPassed(passed: boolean[]): boolean {
  return passed.length === CHECKLIST_ITEMS && passed.every(Boolean)
}

interface BuildContextType extends BuildState {
  steps: typeof STEPS
  setArtifact: (step: number, artifact: string) => void
  setOutcome: (step: number, outcome: BuildOutcome) => void
  goNext: (fromStep?: number) => void
  goPrev: () => void
  hasArtifactForStep: (step: number) => boolean
  canProceedFromStep: (step: number) => boolean
  setProofLinks: (links: Partial<ProofLinks>) => void
  setChecklistItem: (index: number, passed: boolean) => void
  isShipped: boolean
  reset: () => void
}

const BuildContext = createContext<BuildContextType | null>(null)

function loadProofLinks(): ProofLinks {
  try {
    const raw = localStorage.getItem(STORAGE_FINAL_SUBMISSION)
    if (!raw) return { lovable: '', github: '', deploy: '' }
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (parsed && typeof parsed === 'object') {
      return {
        lovable: String(parsed.lovable ?? ''),
        github: String(parsed.github ?? ''),
        deploy: String(parsed.deploy ?? ''),
      }
    }
  } catch (_) {}
  return { lovable: '', github: '', deploy: '' }
}

function loadChecklist(): boolean[] {
  try {
    const raw = localStorage.getItem(STORAGE_CHECKLIST)
    if (!raw) return Array(CHECKLIST_ITEMS).fill(false)
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length === CHECKLIST_ITEMS) {
      return parsed.map((x: unknown) => Boolean(x))
    }
  } catch (_) {}
  return Array(CHECKLIST_ITEMS).fill(false)
}

function loadInitialState(): BuildState {
  const artifacts: Record<number, StepArtifact> = { ...initialArtifacts }
  const stepStatuses: Record<number, StepStatus> = { ...initialStatuses }
  try {
    for (let i = 1; i <= 8; i++) {
      const artKey = `${STORAGE_PREFIX}${i}${STORAGE_ARTIFACT_SUFFIX}`
      const outKey = `${STORAGE_PREFIX}${i}${STORAGE_OUTCOME_SUFFIX}`
      const artifact = localStorage.getItem(artKey)
      const outcome = localStorage.getItem(outKey) as BuildOutcome | null
      if (artifact) artifacts[i] = { ...artifacts[i], artifact }
      if (outcome && ['worked', 'error', 'screenshot'].includes(outcome)) {
        artifacts[i] = { ...artifacts[i], outcome }
        if (outcome === 'worked') stepStatuses[i] = 'complete'
      }
    }
  } catch (_) {}
  return {
    currentStep: 1,
    stepStatuses,
    artifacts,
    proofLinks: loadProofLinks(),
    checklistPassed: loadChecklist(),
  }
}

export function BuildProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BuildState>(loadInitialState)

  const setArtifact = useCallback((step: number, artifact: string) => {
    const key = `${STORAGE_PREFIX}${step}${STORAGE_ARTIFACT_SUFFIX}`
    try {
      localStorage.setItem(key, artifact)
    } catch (_) {}
    setState((s) => ({
      ...s,
      artifacts: {
        ...s.artifacts,
        [step]: { ...s.artifacts[step], artifact },
      },
    }))
  }, [])

  const setOutcome = useCallback((step: number, outcome: BuildOutcome) => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${step}${STORAGE_OUTCOME_SUFFIX}`, outcome)
    } catch (_) {}
    setState((s) => ({
      ...s,
      artifacts: {
        ...s.artifacts,
        [step]: { ...s.artifacts[step], outcome },
      },
      stepStatuses: {
        ...s.stepStatuses,
        [step]: outcome === 'worked' ? 'complete' : s.stepStatuses[step],
      },
    }))
  }, [])

  const hasArtifactForStep = useCallback((step: number) => {
    return Boolean(state.artifacts[step]?.artifact?.trim())
  }, [state.artifacts])

  const canProceedFromStep = useCallback((step: number) => {
    const art = state.artifacts[step]
    return Boolean(art?.artifact?.trim() && art?.outcome === 'worked')
  }, [state.artifacts])

  const goNext = useCallback((fromStep?: number) => {
    const step = fromStep ?? state.currentStep
    if (!canProceedFromStep(step) && step < 8) return
    setState((s) => ({
      ...s,
      currentStep: Math.min(8, step + 1),
      stepStatuses: {
        ...s.stepStatuses,
        [step + 1]: 'in_progress',
      },
    }))
  }, [state.currentStep, canProceedFromStep])

  const goPrev = useCallback(() => {
    setState((s) => ({
      ...s,
      currentStep: Math.max(1, s.currentStep - 1),
    }))
  }, [])

  const setProofLinks = useCallback((links: Partial<ProofLinks>) => {
    setState((s) => {
      const next = { ...s.proofLinks, ...links }
      try {
        localStorage.setItem(
          STORAGE_FINAL_SUBMISSION,
          JSON.stringify({ lovable: next.lovable, github: next.github, deploy: next.deploy })
        )
      } catch (_) {}
      return { ...s, proofLinks: next }
    })
  }, [])

  const setChecklistItem = useCallback((index: number, passed: boolean) => {
    setState((s) => {
      const next = [...s.checklistPassed]
      if (index >= 0 && index < CHECKLIST_ITEMS) {
        next[index] = passed
        try {
          localStorage.setItem(STORAGE_CHECKLIST, JSON.stringify(next))
        } catch (_) {}
      }
      return { ...s, checklistPassed: next }
    })
  }, [])

  const isShipped =
    allStepsComplete(state.artifacts) &&
    allChecklistPassed(state.checklistPassed) &&
    validateProofLinks(state.proofLinks)

  const reset = useCallback(() => {
    setState({
      currentStep: 1,
      stepStatuses: { ...initialStatuses },
      artifacts: { ...initialArtifacts },
      proofLinks: { lovable: '', github: '', deploy: '' },
      checklistPassed: Array(CHECKLIST_ITEMS).fill(false),
    })
  }, [])

  return (
    <BuildContext.Provider
      value={{
        ...state,
        steps: STEPS,
        setArtifact,
        setOutcome,
        goNext,
        goPrev,
        hasArtifactForStep,
        canProceedFromStep,
        setProofLinks,
        setChecklistItem,
        isShipped,
        reset,
      }}
    >
      {children}
    </BuildContext.Provider>
  )
}

export function useBuild() {
  const ctx = useContext(BuildContext)
  if (!ctx) throw new Error('useBuild must be used within BuildProvider')
  return ctx
}

export { STEPS }
