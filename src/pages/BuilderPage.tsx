import { useState } from 'react'
import { useResume } from '../context/ResumeContext'
import { useTemplate, type TemplateId, THEME_COLORS, type ThemeId } from '../context/TemplateContext'
import { computeATSScore, getSuggestions, getBulletHints, getATSZone } from '../utils/atsScore'
import type { SkillsCategories } from '../context/ResumeContext'

export function BuilderPage() {
  const { accentColor } = useTemplate()
  const {
    personal,
    setPersonal,
    summary,
    setSummary,
    education,
    addEducation,
    removeEducation,
    updateEducation,
    experience,
    addExperience,
    removeExperience,
    updateExperience,
    links,
    setLinks,
    loadSampleData,
  } = useResume()

  return (
    <div className="builder-page">
      <div className="builder-form">
        <button type="button" className="btn btn-secondary" onClick={loadSampleData}>
          Load Sample Data
        </button>

        <section className="form-section">
          <h3>Personal Info</h3>
          <input
            placeholder="Name"
            value={personal.name}
            onChange={(e) => setPersonal({ name: e.target.value })}
          />
          <input
            placeholder="Email"
            type="email"
            value={personal.email}
            onChange={(e) => setPersonal({ email: e.target.value })}
          />
          <input
            placeholder="Phone"
            value={personal.phone}
            onChange={(e) => setPersonal({ phone: e.target.value })}
          />
          <input
            placeholder="Location"
            value={personal.location}
            onChange={(e) => setPersonal({ location: e.target.value })}
          />
        </section>

        <section className="form-section">
          <h3>Summary</h3>
          <textarea
            placeholder="Professional summary..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={4}
          />
        </section>

        <section className="form-section">
          <h3>Education</h3>
          {education.map((e) => (
            <div key={e.id} className="entry-block">
              <input
                placeholder="Degree"
                value={e.degree}
                onChange={(ev) => updateEducation(e.id, { degree: ev.target.value })}
              />
              <input
                placeholder="School"
                value={e.school}
                onChange={(ev) => updateEducation(e.id, { school: ev.target.value })}
              />
              <input
                placeholder="Dates"
                value={e.dates}
                onChange={(ev) => updateEducation(e.id, { dates: ev.target.value })}
              />
              <button type="button" className="btn-remove" onClick={() => removeEducation(e.id)}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-outline" onClick={addEducation}>
            + Add Education
          </button>
        </section>

        <section className="form-section">
          <h3>Experience</h3>
          {experience.map((e) => (
            <div key={e.id} className="entry-block">
              <input
                placeholder="Title"
                value={e.title}
                onChange={(ev) => updateExperience(e.id, { title: ev.target.value })}
              />
              <input
                placeholder="Company"
                value={e.company}
                onChange={(ev) => updateExperience(e.id, { company: ev.target.value })}
              />
              <input
                placeholder="Dates"
                value={e.dates}
                onChange={(ev) => updateExperience(e.id, { dates: ev.target.value })}
              />
              <textarea
                placeholder="Description"
                value={e.description}
                onChange={(ev) => updateExperience(e.id, { description: ev.target.value })}
                rows={2}
              />
              <BulletHints text={e.description} />
              <button type="button" className="btn-remove" onClick={() => removeExperience(e.id)}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-outline" onClick={addExperience}>
            + Add Experience
          </button>
        </section>

        <ProjectsSection />

        <SkillsSection />

        <section className="form-section">
          <h3>Links</h3>
          <input
            placeholder="GitHub URL"
            value={links.github}
            onChange={(e) => setLinks({ github: e.target.value })}
          />
          <input
            placeholder="LinkedIn URL"
            value={links.linkedin}
            onChange={(e) => setLinks({ linkedin: e.target.value })}
          />
        </section>
      </div>

      <aside className="builder-preview">
        <div className="preview-panel" style={{ ['--accent' as string]: accentColor } as React.CSSProperties}>
          <TemplatePicker />
          <ColorThemePicker />
          <ATSScorePanel />
          <span className="preview-label">Live Preview</span>
          <ResumePreviewShell />
        </div>
      </aside>
    </div>
  )
}

const SKILL_CATEGORIES: { id: keyof SkillsCategories; label: string }[] = [
  { id: 'technical', label: 'Technical Skills' },
  { id: 'soft', label: 'Soft Skills' },
  { id: 'tools', label: 'Tools & Technologies' },
]

function SkillsSection() {
  const { skills, addSkill, removeSkill, addSuggestedSkills } = useResume()
  const [suggestLoading, setSuggestLoading] = useState(false)
  const [tagInputs, setTagInputs] = useState<Record<string, string>>({ technical: '', soft: '', tools: '' })

  const handleKeyDown = (category: keyof SkillsCategories, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const val = tagInputs[category] ?? ''
      addSkill(category, val)
      setTagInputs((s) => ({ ...s, [category]: '' }))
    }
  }

  const handleSuggest = () => {
    setSuggestLoading(true)
    setTimeout(() => {
      addSuggestedSkills()
      setSuggestLoading(false)
    }, 1000)
  }

  return (
    <section className="form-section skills-accordion">
      <h3>Skills</h3>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={handleSuggest}
        disabled={suggestLoading}
      >
        {suggestLoading ? 'Adding...' : '✨ Suggest Skills'}
      </button>
      {SKILL_CATEGORIES.map(({ id, label }) => (
        <div key={id} className="skill-category">
          <h4 className="skill-category-label">
            {label} ({skills[id].length})
          </h4>
          <div className="skill-pills">
            {skills[id].map((s) => (
              <span key={s} className="skill-pill">
                {s}
                <button type="button" className="skill-pill-remove" onClick={() => removeSkill(id, s)}>×</button>
              </span>
            ))}
          </div>
          <input
            type="text"
            placeholder="Type skill and press Enter"
            value={tagInputs[id] ?? ''}
            onChange={(e) => setTagInputs((s) => ({ ...s, [id]: e.target.value }))}
            onKeyDown={(e) => handleKeyDown(id, e)}
          />
        </div>
      ))}
    </section>
  )
}

function ProjectsSection() {
  const { projects, addProject, removeProject, updateProject } = useResume()
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const toggle = (id: string) => {
    setExpanded((e) => ({ ...e, [id]: e[id] === undefined ? false : !e[id] }))
  }

  const addTechToProject = (projectId: string, tech: string) => {
    const trimmed = tech.trim()
    if (!trimmed) return
    const p = projects.find((x) => x.id === projectId)
    if (!p) return
    const stack = p.techStack ?? []
    if (stack.includes(trimmed)) return
    updateProject(projectId, { techStack: [...stack, trimmed] })
  }

  const removeTechFromProject = (projectId: string, tech: string) => {
    const p = projects.find((x) => x.id === projectId)
    if (!p) return
    updateProject(projectId, { techStack: (p.techStack ?? []).filter((t) => t !== tech) })
  }

  return (
    <section className="form-section projects-accordion">
      <h3>Projects</h3>
      {projects.map((p) => (
        <div key={p.id} className="project-accordion-item">
          <button
            type="button"
            className="project-accordion-header"
            onClick={() => toggle(p.id)}
          >
            <span>{p.name || 'Untitled Project'}</span>
            <span className="project-accordion-chevron">{(expanded[p.id] ?? true) ? '−' : '+'}</span>
          </button>
          {(expanded[p.id] ?? true) && (
            <div className="project-accordion-body">
              <input
                placeholder="Project Title"
                value={p.name}
                onChange={(e) => updateProject(p.id, { name: e.target.value })}
              />
              <textarea
                placeholder="Description (max 200 chars)"
                value={p.description ?? ''}
                onChange={(e) => updateProject(p.id, { description: e.target.value.slice(0, 200) })}
                rows={2}
                maxLength={200}
              />
              <span className="char-counter">{(p.description ?? '').length}/200</span>
              <BulletHints text={p.description} />
              <div className="project-tech-stack">
                <label>Tech Stack</label>
                <div className="skill-pills">
                  {(p.techStack ?? []).map((t) => (
                    <span key={t} className="skill-pill">
                      {t}
                      <button type="button" className="skill-pill-remove" onClick={() => removeTechFromProject(p.id, t)}>×</button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Add tech, press Enter"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTechToProject(p.id, (e.target as HTMLInputElement).value)
                      ;(e.target as HTMLInputElement).value = ''
                    }
                  }}
                />
              </div>
              <input
                placeholder="Live URL (optional)"
                value={p.liveUrl ?? ''}
                onChange={(e) => updateProject(p.id, { liveUrl: e.target.value })}
              />
              <input
                placeholder="GitHub URL (optional)"
                value={p.githubUrl ?? p.link ?? ''}
                onChange={(e) => updateProject(p.id, { githubUrl: e.target.value })}
              />
              <button type="button" className="btn-remove" onClick={() => removeProject(p.id)}>
                Delete
              </button>
            </div>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline" onClick={addProject}>
        + Add Project
      </button>
    </section>
  )
}

function TemplatePicker() {
  const { template, setTemplate, templates, accentColor } = useTemplate()
  return (
    <div className="template-picker">
      <span className="template-picker-label">Template</span>
      <div className="template-thumbnails">
        {templates.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`template-thumbnail ${template === t.id ? 'active' : ''}`}
            onClick={() => setTemplate(t.id)}
            aria-pressed={template === t.id}
          >
            <TemplateThumbnailSketch templateId={t.id} accentColor={accentColor} />
            <span className="template-thumbnail-label">{t.label}</span>
            {template === t.id && <span className="template-thumbnail-check">✓</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

function TemplateThumbnailSketch({ templateId, accentColor }: { templateId: TemplateId; accentColor: string }) {
  if (templateId === 'classic') {
    return (
      <div className="thumb-sketch thumb-classic" style={{ ['--thumb-accent' as string]: accentColor }}>
        <div className="thumb-header" />
        <div className="thumb-rule" />
        <div className="thumb-line short" />
        <div className="thumb-rule" />
        <div className="thumb-line" />
        <div className="thumb-line short" />
        <div className="thumb-rule" />
        <div className="thumb-line" />
      </div>
    )
  }
  if (templateId === 'modern') {
    return (
      <div className="thumb-sketch thumb-modern" style={{ ['--thumb-accent' as string]: accentColor }}>
        <div className="thumb-sidebar" />
        <div className="thumb-main">
          <div className="thumb-line" />
          <div className="thumb-line short" />
          <div className="thumb-line short" />
        </div>
      </div>
    )
  }
  return (
    <div className="thumb-sketch thumb-minimal" style={{ ['--thumb-accent' as string]: accentColor }}>
      <div className="thumb-line" />
      <div className="thumb-gap" />
      <div className="thumb-line short" />
      <div className="thumb-gap" />
      <div className="thumb-line short" />
    </div>
  )
}

function ColorThemePicker() {
  const { theme, setTheme } = useTemplate()
  const themes: { id: ThemeId; label: string }[] = [
    { id: 'teal', label: 'Teal' },
    { id: 'navy', label: 'Navy' },
    { id: 'burgundy', label: 'Burgundy' },
    { id: 'forest', label: 'Forest' },
    { id: 'charcoal', label: 'Charcoal' },
  ]
  return (
    <div className="color-theme-picker">
      <span className="color-theme-label">Color Theme</span>
      <div className="color-theme-circles">
        {themes.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`color-circle ${theme === t.id ? 'active' : ''}`}
            style={{ backgroundColor: THEME_COLORS[t.id] }}
            onClick={() => setTheme(t.id)}
            title={t.label}
            aria-label={`${t.label} theme`}
            aria-pressed={theme === t.id}
          />
        ))}
      </div>
    </div>
  )
}

function BulletHints({ text }: { text: string }) {
  const hints = getBulletHints(text)
  if (hints.length === 0) return null
  return (
    <div className="bullet-hints">
      {hints.map((h, i) => (
        <span key={i} className="bullet-hint">{h}</span>
      ))}
    </div>
  )
}

function ATSScorePanel() {
  const data = useResume()
  const score = computeATSScore(data)
  const suggestions = getSuggestions(data)
  const zone = getATSZone(score)

  return (
    <div className={`ats-panel ats-zone-${zone}`}>
      <span className="ats-label">ATS Readiness Score</span>
      <div className="ats-meter-wrap">
        <div className="ats-meter-bar" style={{ width: `${score}%` }} />
      </div>
      <div className="ats-score-value">{score}</div>
      {suggestions.length > 0 && (
        <ul className="ats-suggestions">
          {suggestions.map((s) => (
            <li key={s.id}>
              {s.text} (+{s.points} points)
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ResumePreviewShell() {
  const { personal, summary, education, experience, projects, skills, links } = useResume()
  const { template } = useTemplate()
  const hasSkills = skills.technical.length > 0 || skills.soft.length > 0 || skills.tools.length > 0

  if (template === 'modern') {
    return (
      <div className="resume-shell resume-template-modern">
        <div className="resume-modern-sidebar">
          <div className="resume-modern-contact">
            {personal.email && <span>{personal.email}</span>}
            {personal.phone && <span>{personal.phone}</span>}
            {personal.location && <span>{personal.location}</span>}
          </div>
          {hasSkills && (
            <div className="resume-modern-skills">
              <div className="resume-shell-heading">Skills</div>
              <div className="resume-shell-skills">
                {skills.technical.length > 0 && (
                  <div className="resume-shell-skill-group">
                    <span className="resume-shell-skill-label">Technical</span>
                    <div className="resume-shell-pills">
                      {skills.technical.map((s) => (
                        <span key={s} className="resume-shell-pill">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {skills.soft.length > 0 && (
                  <div className="resume-shell-skill-group">
                    <span className="resume-shell-skill-label">Soft</span>
                    <div className="resume-shell-pills">
                      {skills.soft.map((s) => (
                        <span key={s} className="resume-shell-pill">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {skills.tools.length > 0 && (
                  <div className="resume-shell-skill-group">
                    <span className="resume-shell-skill-label">Tools</span>
                    <div className="resume-shell-pills">
                      {skills.tools.map((s) => (
                        <span key={s} className="resume-shell-pill">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          {(links.github || links.linkedin) && (
            <div className="resume-modern-links">
              {links.github && <span>{links.github}</span>}
              {links.linkedin && <span>{links.linkedin}</span>}
            </div>
          )}
        </div>
        <div className="resume-modern-main">
          <div className="resume-shell-name">{personal.name || 'Your Name'}</div>
          {summary && (
            <div className="resume-shell-section">
              <div className="resume-shell-heading">Summary</div>
              <p>{summary}</p>
            </div>
          )}
          {education.length > 0 && (
            <div className="resume-shell-section">
              <div className="resume-shell-heading">Education</div>
              {education.map((e) => (
                <div key={e.id} className="resume-shell-item">
                  <strong>{e.degree || 'Degree'}</strong> — {e.school || 'School'} {e.dates && `(${e.dates})`}
                </div>
              ))}
            </div>
          )}
          {experience.length > 0 && (
            <div className="resume-shell-section">
              <div className="resume-shell-heading">Experience</div>
              {experience.map((e) => (
                <div key={e.id} className="resume-shell-item">
                  <strong>{e.title || 'Title'}</strong> — {e.company || 'Company'} {e.dates && `(${e.dates})`}
                  {e.description && <p>{e.description}</p>}
                </div>
              ))}
            </div>
          )}
          {projects.length > 0 && (
            <div className="resume-shell-section">
              <div className="resume-shell-heading">Projects</div>
              <div className="resume-shell-projects">
                {projects.map((p) => (
                  <div key={p.id} className="resume-shell-project-card">
                    <div className="resume-shell-project-title">
                      <strong>{p.name || 'Project'}</strong>
                      <span className="resume-shell-project-links">
                        {p.liveUrl && <a href={p.liveUrl.startsWith('http') ? p.liveUrl : 'https://' + p.liveUrl} target="_blank" rel="noopener noreferrer" title="Live site">🔗</a>}
                        {(p.githubUrl || p.link) && <a href={((p.githubUrl || p.link)!).startsWith('http') ? (p.githubUrl || p.link)! : 'https://' + (p.githubUrl || p.link)!} target="_blank" rel="noopener noreferrer" title="GitHub"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg></a>}
                      </span>
                    </div>
                    {p.description && <p>{p.description}</p>}
                    {(p.techStack?.length ?? 0) > 0 && (
                      <div className="resume-shell-project-tech">
                        {(p.techStack ?? []).map((t) => (
                          <span key={t} className="resume-shell-pill">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`resume-shell resume-template-${template}`}>
      <div className="resume-shell-header">
        <div className="resume-shell-name">{personal.name || 'Your Name'}</div>
        <div className="resume-shell-contact">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
        </div>
      </div>
      {summary && (
        <div className="resume-shell-section">
          <div className="resume-shell-heading">Summary</div>
          <p>{summary}</p>
        </div>
      )}
      {education.length > 0 && (
        <div className="resume-shell-section">
          <div className="resume-shell-heading">Education</div>
          {education.map((e) => (
            <div key={e.id} className="resume-shell-item">
              <strong>{e.degree || 'Degree'}</strong> — {e.school || 'School'} {e.dates && `(${e.dates})`}
            </div>
          ))}
        </div>
      )}
      {experience.length > 0 && (
        <div className="resume-shell-section">
          <div className="resume-shell-heading">Experience</div>
          {experience.map((e) => (
            <div key={e.id} className="resume-shell-item">
              <strong>{e.title || 'Title'}</strong> — {e.company || 'Company'} {e.dates && `(${e.dates})`}
              {e.description && <p>{e.description}</p>}
            </div>
          ))}
        </div>
      )}
      {projects.length > 0 && (
        <div className="resume-shell-section">
          <div className="resume-shell-heading">Projects</div>
          <div className="resume-shell-projects">
            {projects.map((p) => (
              <div key={p.id} className="resume-shell-project-card">
                <div className="resume-shell-project-title">
                  <strong>{p.name || 'Project'}</strong>
                  <span className="resume-shell-project-links">
                    {p.liveUrl && (
                      <a href={p.liveUrl.startsWith('http') ? p.liveUrl : 'https://' + p.liveUrl} target="_blank" rel="noopener noreferrer" title="Live site">
                        🔗
                      </a>
                    )}
                    {(p.githubUrl || p.link) && (
                      <a href={(p.githubUrl || p.link)!.startsWith('http') ? (p.githubUrl || p.link)! : 'https://' + (p.githubUrl || p.link)!} target="_blank" rel="noopener noreferrer" title="GitHub">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                      </a>
                    )}
                  </span>
                </div>
                {p.description && <p>{p.description}</p>}
                {(p.techStack?.length ?? 0) > 0 && (
                  <div className="resume-shell-project-tech">
                    {(p.techStack ?? []).map((t) => (
                      <span key={t} className="resume-shell-pill">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {(skills.technical.length > 0 || skills.soft.length > 0 || skills.tools.length > 0) && (
        <div className="resume-shell-section">
          <div className="resume-shell-heading">Skills</div>
          <div className="resume-shell-skills">
            {skills.technical.length > 0 && (
              <div className="resume-shell-skill-group">
                <span className="resume-shell-skill-label">Technical</span>
                <div className="resume-shell-pills">
                  {skills.technical.map((s) => (
                    <span key={s} className="resume-shell-pill">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {skills.soft.length > 0 && (
              <div className="resume-shell-skill-group">
                <span className="resume-shell-skill-label">Soft</span>
                <div className="resume-shell-pills">
                  {skills.soft.map((s) => (
                    <span key={s} className="resume-shell-pill">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {skills.tools.length > 0 && (
              <div className="resume-shell-skill-group">
                <span className="resume-shell-skill-label">Tools</span>
                <div className="resume-shell-pills">
                  {skills.tools.map((s) => (
                    <span key={s} className="resume-shell-pill">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {(links.github || links.linkedin) && (
        <div className="resume-shell-section">
          <div className="resume-shell-heading">Links</div>
          <p>{[links.github, links.linkedin].filter(Boolean).join(' · ')}</p>
        </div>
      )}
      {!personal.name && !summary && education.length === 0 && experience.length === 0 && projects.length === 0 && skills.technical.length === 0 && skills.soft.length === 0 && skills.tools.length === 0 && !links.github && !links.linkedin && (
        <div className="resume-shell-empty">Your resume will appear here</div>
      )}
    </div>
  )
}
