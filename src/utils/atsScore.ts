import type { ResumeData } from '../context/ResumeContext'

const ACTION_VERBS =
  /\b(built|led|designed|improved|created|developed|implemented|managed|achieved|delivered|optimized|launched|established|streamlined|automated|coordinated|transformed|increased|reduced|expanded)\b/i

function hasActionVerbsInSummary(text: string): boolean {
  return text.trim().length > 0 && ACTION_VERBS.test(text)
}

function hasBullets(text: string): boolean {
  const lines = text.split(/\n/).map((l) => l.replace(/^[\s•\-*]+/, '').trim()).filter(Boolean)
  return lines.length > 0
}

export function computeATSScore(data: ResumeData): number {
  let score = 0

  if (data.personal.name?.trim()) score += 10
  if (data.personal.email?.trim()) score += 10
  if ((data.summary?.trim() ?? '').length > 50) score += 10
  if (
    data.experience.length >= 1 &&
    data.experience.some((e) => hasBullets(e.description?.trim() ?? ''))
  )
    score += 15
  if (data.education.length >= 1) score += 10
  const skillCount =
    (data.skills.technical?.length ?? 0) +
    (data.skills.soft?.length ?? 0) +
    (data.skills.tools?.length ?? 0)
  if (skillCount >= 5) score += 10
  if (data.projects.length >= 1) score += 10
  if (data.personal.phone?.trim()) score += 5
  if (data.links.linkedin?.trim()) score += 5
  if (data.links.github?.trim()) score += 5
  if (hasActionVerbsInSummary(data.summary ?? '')) score += 10

  return Math.min(100, score)
}

export type ATSZone = 'needs-work' | 'getting-there' | 'strong'

export function getATSZone(score: number): ATSZone {
  if (score <= 40) return 'needs-work'
  if (score <= 70) return 'getting-there'
  return 'strong'
}

export function getATSLabel(score: number): string {
  const zone = getATSZone(score)
  if (zone === 'needs-work') return 'Needs Work'
  if (zone === 'getting-there') return 'Getting There'
  return 'Strong Resume'
}

export type SuggestionId =
  | 'name'
  | 'email'
  | 'summary'
  | 'summary-verbs'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'phone'
  | 'linkedin'
  | 'github'

export interface Suggestion {
  id: SuggestionId
  text: string
  points: number
}

export function getSuggestions(data: ResumeData): Suggestion[] {
  const list: Suggestion[] = []

  if (!data.personal.name?.trim()) {
    list.push({ id: 'name', text: 'Add your name', points: 10 })
  }
  if (!data.personal.email?.trim()) {
    list.push({ id: 'email', text: 'Add your email', points: 10 })
  }
  if ((data.summary?.trim() ?? '').length <= 50) {
    list.push({
      id: 'summary',
      text: 'Add a professional summary (50+ characters)',
      points: 10,
    })
  }
  if (
    data.experience.length < 1 ||
    !data.experience.some((e) => hasBullets(e.description?.trim() ?? ''))
  ) {
    list.push({
      id: 'experience',
      text: 'Add at least 1 experience entry with bullet points',
      points: 15,
    })
  }
  if (data.education.length < 1) {
    list.push({ id: 'education', text: 'Add at least 1 education entry', points: 10 })
  }
  const skillCount =
    (data.skills.technical?.length ?? 0) +
    (data.skills.soft?.length ?? 0) +
    (data.skills.tools?.length ?? 0)
  if (skillCount < 5) {
    list.push({ id: 'skills', text: `Add at least 5 skills (you have ${skillCount})`, points: 10 })
  }
  if (data.projects.length < 1) {
    list.push({ id: 'projects', text: 'Add at least 1 project', points: 10 })
  }
  if (!data.personal.phone?.trim()) {
    list.push({ id: 'phone', text: 'Add your phone number', points: 5 })
  }
  if (!data.links.linkedin?.trim()) {
    list.push({ id: 'linkedin', text: 'Add your LinkedIn profile', points: 5 })
  }
  if (!data.links.github?.trim()) {
    list.push({ id: 'github', text: 'Add your GitHub profile', points: 5 })
  }
  if (
    (data.summary?.trim() ?? '').length > 0 &&
    !hasActionVerbsInSummary(data.summary ?? '')
  ) {
    list.push({
      id: 'summary-verbs',
      text: 'Add action verbs to summary (built, led, designed, improved, etc.)',
      points: 10,
    })
  }

  return list
}

export interface TopImprovement {
  id: string
  text: string
}

export function getTopImprovements(data: ResumeData): TopImprovement[] {
  return getSuggestions(data).slice(0, 5).map((s) => ({
    id: s.id,
    text: `${s.text} (+${s.points} points)`,
  }))
}

const BULLET_HINT_VERBS =
  /^(built|developed|designed|implemented|led|improved|created|optimized|automated)\b/i

export function getBulletHints(text: string): string[] {
  const hints: string[] = []
  if (!text.trim()) return hints

  const lines = text.split(/\n/).map((l) => l.replace(/^[\s•\-*]+\s*/, '').trim()).filter(Boolean)
  if (lines.length === 0) return hints

  const hasActionVerb = lines.some((line) => BULLET_HINT_VERBS.test(line))
  if (!hasActionVerb) {
    hints.push('Start with a strong action verb.')
  }

  if (!/\d+%?|\d+[kKmM]?|%|[0-9]/.test(text)) {
    hints.push('Add measurable impact (numbers).')
  }

  return hints
}
