import type { ResumeData } from '../context/ResumeContext'

export function buildPlainTextResume(data: ResumeData): string {
  const lines: string[] = []

  lines.push(data.personal.name || 'Your Name')
  const contact = [data.personal.email, data.personal.phone, data.personal.location]
    .filter(Boolean)
    .join(' | ')
  if (contact) lines.push(contact)
  lines.push('')

  if (data.summary) {
    lines.push('Summary')
    lines.push(data.summary)
    lines.push('')
  }

  if (data.education.length > 0) {
    lines.push('Education')
    data.education.forEach((e) => {
      lines.push(`${e.degree} — ${e.school} ${e.dates ? `(${e.dates})` : ''}`)
    })
    lines.push('')
  }

  if (data.experience.length > 0) {
    lines.push('Experience')
    data.experience.forEach((e) => {
      lines.push(`${e.title} — ${e.company} ${e.dates ? `(${e.dates})` : ''}`)
      if (e.description) {
        e.description.split('\n').forEach((line) => {
          if (line.trim()) lines.push(`  • ${line.trim()}`)
        })
      }
    })
    lines.push('')
  }

  if (data.projects.length > 0) {
    lines.push('Projects')
    data.projects.forEach((p) => {
      const urls = [p.liveUrl, p.githubUrl].filter(Boolean).join(' | ')
      lines.push(p.name + (urls ? ` — ${urls}` : ''))
      if (p.description) {
        p.description.split('\n').forEach((line) => {
          if (line.trim()) lines.push(`  • ${line.trim()}`)
        })
      }
      if (p.techStack?.length) lines.push(`  Tech: ${p.techStack.join(', ')}`)
    })
    lines.push('')
  }

  const allSkills = [...data.skills.technical, ...data.skills.soft, ...data.skills.tools]
  if (allSkills.length > 0) {
    lines.push('Skills')
    lines.push(allSkills.join(', '))
    lines.push('')
  }

  if (data.links.github || data.links.linkedin) {
    lines.push('Links')
    const linkParts = [data.links.github, data.links.linkedin].filter(Boolean)
    lines.push(linkParts.join(' | '))
  }

  return lines.join('\n').trim()
}

export function isResumeIncomplete(data: ResumeData): boolean {
  const hasName = Boolean(data.personal.name?.trim())
  const hasContent = data.projects.length > 0 || data.experience.length > 0
  return !hasName || !hasContent
}
