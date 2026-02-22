import { useState } from 'react'
import { useResume } from '../context/ResumeContext'
import { useTemplate } from '../context/TemplateContext'
import { buildPlainTextResume, isResumeIncomplete } from '../utils/exportResume'
import {
  computeATSScore,
  getSuggestions,
  getATSZone,
  getATSLabel,
} from '../utils/atsScore'
import type { TemplateId, ThemeId } from '../context/TemplateContext'
import { THEME_COLORS } from '../context/TemplateContext'

export function PreviewPage() {
  const { personal, summary, education, experience, projects, skills, links } = useResume()
  const { template, setTemplate, templates, theme, setTheme, accentColor } = useTemplate()
  const [toast, setToast] = useState<string | null>(null)

  const showIncompleteWarning = isResumeIncomplete({
    personal,
    summary,
    education,
    experience,
    projects,
    skills,
    links,
  })

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = () => {
    window.print()
    setToast('Choose "Save as PDF" in the print dialog to download.')
    setTimeout(() => setToast(null), 4000)
  }

  const handleCopyText = async () => {
    const text = buildPlainTextResume({
      personal,
      summary,
      education,
      experience,
      projects,
      skills,
      links,
    })
    try {
      await navigator.clipboard.writeText(text)
    } catch (_) {
      // Fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
  }

  const themes: { id: ThemeId; label: string }[] = [
    { id: 'teal', label: 'Teal' },
    { id: 'navy', label: 'Navy' },
    { id: 'burgundy', label: 'Burgundy' },
    { id: 'forest', label: 'Forest' },
    { id: 'charcoal', label: 'Charcoal' },
  ]

  return (
    <div className="preview-page" style={{ ['--accent' as string]: accentColor } as React.CSSProperties}>
      {toast && (
        <div className="preview-toast" role="status">
          {toast}
        </div>
      )}
      <div className="preview-actions no-print">
        <div className="preview-template-picker">
          <span className="template-picker-label">Template</span>
          <div className="preview-template-thumbnails">
            {templates.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`template-thumbnail ${template === t.id ? 'active' : ''}`}
                onClick={() => setTemplate(t.id)}
              >
                <PreviewThumbSketch templateId={t.id} accentColor={accentColor} />
                <span className="template-thumbnail-label">{t.label}</span>
                {template === t.id && <span className="template-thumbnail-check">✓</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="preview-color-picker">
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
              />
            ))}
          </div>
        </div>
        <ATSCircularScore />
        <div className="preview-export-row">
          {showIncompleteWarning && (
            <p className="preview-incomplete-warning">Your resume may look incomplete.</p>
          )}
          <div className="preview-export-buttons">
            <button type="button" className="btn btn-secondary" onClick={handleDownloadPDF}>
              Download PDF
            </button>
            <button type="button" className="btn btn-secondary" onClick={handlePrint}>
              Print / Save as PDF
            </button>
            <button type="button" className="btn btn-primary" onClick={handleCopyText}>
              Copy Resume as Text
            </button>
          </div>
        </div>
      </div>

      <div className="preview-resume-wrapper">
        {template === 'modern' ? (
          <div className="preview-resume resume-template-modern preview-resume-modern">
            <div className="preview-modern-sidebar">
              <div className="preview-modern-contact">
                {personal.email && <span>{personal.email}</span>}
                {personal.phone && <span>{personal.phone}</span>}
                {personal.location && <span>{personal.location}</span>}
              </div>
              {(skills.technical.length > 0 || skills.soft.length > 0 || skills.tools.length > 0) && (
                <section className="preview-modern-skills">
                  <h2>Skills</h2>
                  <div className="preview-skills-groups">
                    {skills.technical.length > 0 && (
                      <div className="preview-skill-group">
                        <span className="preview-skill-label">Technical</span>
                        <div className="preview-pills">
                          {skills.technical.map((s) => (
                            <span key={s} className="preview-pill">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {skills.soft.length > 0 && (
                      <div className="preview-skill-group">
                        <span className="preview-skill-label">Soft</span>
                        <div className="preview-pills">
                          {skills.soft.map((s) => (
                            <span key={s} className="preview-pill">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {skills.tools.length > 0 && (
                      <div className="preview-skill-group">
                        <span className="preview-skill-label">Tools</span>
                        <div className="preview-pills">
                          {skills.tools.map((s) => (
                            <span key={s} className="preview-pill">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}
              {(links.github || links.linkedin) && (
                <div className="preview-modern-links">
                  {links.github && <span>{links.github}</span>}
                  {links.linkedin && <span>{links.linkedin}</span>}
                </div>
              )}
            </div>
            <div className="preview-modern-main">
              <h1 className="preview-name">{personal.name || 'Your Name'}</h1>
              {summary && (
                <section className="preview-section">
                  <h2>Summary</h2>
                  <p>{summary}</p>
                </section>
              )}
              {education.length > 0 && (
                <section className="preview-section">
                  <h2>Education</h2>
                  {education.map((e) => (
                    <div key={e.id} className="preview-entry">
                      <div className="preview-entry-head">
                        <strong>{e.degree}</strong>
                        <span className="preview-date">{e.dates}</span>
                      </div>
                      <div className="preview-entry-sub">{e.school}</div>
                    </div>
                  ))}
                </section>
              )}
              {experience.length > 0 && (
                <section className="preview-section">
                  <h2>Experience</h2>
                  {experience.map((e) => (
                    <div key={e.id} className="preview-entry">
                      <div className="preview-entry-head">
                        <strong>{e.title}</strong>
                        <span className="preview-date">{e.dates}</span>
                      </div>
                      <div className="preview-entry-sub">{e.company}</div>
                      {e.description && <p className="preview-desc">{e.description}</p>}
                    </div>
                  ))}
                </section>
              )}
              {projects.length > 0 && (
                <section className="preview-section preview-section-projects">
                  <h2>Projects</h2>
                  <div className="preview-projects-grid">
                    {projects.map((p) => (
                      <div key={p.id} className="preview-project-card">
                        <div className="preview-project-head">
                          <strong>{p.name}</strong>
                          <span className="preview-project-links">
                            {p.liveUrl && <a href={p.liveUrl.startsWith('http') ? p.liveUrl : 'https://' + p.liveUrl} target="_blank" rel="noopener noreferrer" title="Live site">🔗</a>}
                            {(p.githubUrl || p.link) && <a href={((p.githubUrl || p.link) as string).startsWith('http') ? (p.githubUrl || p.link) as string : 'https://' + (p.githubUrl || p.link)} target="_blank" rel="noopener noreferrer" title="GitHub">↗</a>}
                          </span>
                        </div>
                        {p.description && <p className="preview-desc">{p.description}</p>}
                        {(p.techStack?.length ?? 0) > 0 && (
                          <div className="preview-project-tech">
                            {(p.techStack ?? []).map((t) => (
                              <span key={t} className="preview-pill">{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {!personal.name && !summary && education.length === 0 && experience.length === 0 && projects.length === 0 && (
                <p className="preview-empty">Add content in the Builder to see your resume here.</p>
              )}
            </div>
          </div>
        ) : (
        <div className={`preview-resume resume-template-${template}`}>
          <header className="preview-header">
            <h1 className="preview-name">{personal.name || 'Your Name'}</h1>
            <div className="preview-contact">
              {personal.email && <span>{personal.email}</span>}
              {personal.phone && <span>{personal.phone}</span>}
              {personal.location && <span>{personal.location}</span>}
            </div>
          </header>

          {summary && (
            <section className="preview-section">
              <h2>Summary</h2>
              <p>{summary}</p>
            </section>
          )}

          {education.length > 0 && (
            <section className="preview-section">
              <h2>Education</h2>
              {education.map((e) => (
                <div key={e.id} className="preview-entry">
                  <div className="preview-entry-head">
                    <strong>{e.degree}</strong>
                    <span className="preview-date">{e.dates}</span>
                  </div>
                  <div className="preview-entry-sub">{e.school}</div>
                </div>
              ))}
            </section>
          )}

          {experience.length > 0 && (
            <section className="preview-section">
              <h2>Experience</h2>
              {experience.map((e) => (
                <div key={e.id} className="preview-entry">
                  <div className="preview-entry-head">
                    <strong>{e.title}</strong>
                    <span className="preview-date">{e.dates}</span>
                  </div>
                  <div className="preview-entry-sub">{e.company}</div>
                  {e.description && <p className="preview-desc">{e.description}</p>}
                </div>
              ))}
            </section>
          )}

          {projects.length > 0 && (
            <section className="preview-section preview-section-projects">
              <h2>Projects</h2>
              <div className="preview-projects-grid">
                {projects.map((p) => (
                  <div key={p.id} className="preview-project-card">
                    <div className="preview-project-head">
                      <strong>{p.name}</strong>
                      <span className="preview-project-links">
                        {p.liveUrl && (
                          <a href={p.liveUrl.startsWith('http') ? p.liveUrl : 'https://' + p.liveUrl} target="_blank" rel="noopener noreferrer" title="Live site">🔗</a>
                        )}
                        {(p.githubUrl || p.link) && (
                          <a href={((p.githubUrl || p.link) as string).startsWith('http') ? (p.githubUrl || p.link) as string : 'https://' + (p.githubUrl || p.link)} target="_blank" rel="noopener noreferrer" title="GitHub">↗</a>
                        )}
                      </span>
                    </div>
                    {p.description && <p className="preview-desc">{p.description}</p>}
                    {(p.techStack?.length ?? 0) > 0 && (
                      <div className="preview-project-tech">
                        {(p.techStack ?? []).map((t) => (
                          <span key={t} className="preview-pill">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {(skills.technical.length > 0 || skills.soft.length > 0 || skills.tools.length > 0) && (
            <section className="preview-section">
              <h2>Skills</h2>
              <div className="preview-skills-groups">
                {skills.technical.length > 0 && (
                  <div className="preview-skill-group">
                    <span className="preview-skill-label">Technical</span>
                    <div className="preview-pills">
                      {skills.technical.map((s) => (
                        <span key={s} className="preview-pill">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {skills.soft.length > 0 && (
                  <div className="preview-skill-group">
                    <span className="preview-skill-label">Soft</span>
                    <div className="preview-pills">
                      {skills.soft.map((s) => (
                        <span key={s} className="preview-pill">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {skills.tools.length > 0 && (
                  <div className="preview-skill-group">
                    <span className="preview-skill-label">Tools</span>
                    <div className="preview-pills">
                      {skills.tools.map((s) => (
                        <span key={s} className="preview-pill">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {(links.github || links.linkedin) && (
            <section className="preview-section">
              <h2>Links</h2>
              <p>
                {links.github && <a href={links.github.startsWith('http') ? links.github : 'https://' + links.github}>{links.github}</a>}
                {links.github && links.linkedin && ' · '}
                {links.linkedin && <a href={links.linkedin.startsWith('http') ? links.linkedin : 'https://' + links.linkedin}>{links.linkedin}</a>}
              </p>
            </section>
          )}

          {!personal.name && !summary && education.length === 0 && experience.length === 0 && projects.length === 0 && skills.technical.length === 0 && skills.soft.length === 0 && skills.tools.length === 0 && (
            <p className="preview-empty">Add content in the Builder to see your resume here.</p>
          )}
        </div>
        )}
      </div>
    </div>
  )
}

function ATSCircularScore() {
  const data = useResume()
  const score = computeATSScore(data)
  const suggestions = getSuggestions(data)
  const zone = getATSZone(score)
  const label = getATSLabel(score)

  return (
    <div className={`ats-circular-panel ats-zone-${zone} no-print`}>
      <span className="ats-circular-label">ATS Score</span>
      <div className="ats-circular-wrap">
        <svg className="ats-circular-svg" viewBox="0 0 120 120">
          <circle
            className="ats-circular-bg"
            cx="60"
            cy="60"
            r="52"
            fill="none"
            strokeWidth="10"
          />
          <circle
            className="ats-circular-fill"
            cx="60"
            cy="60"
            r="52"
            fill="none"
            strokeWidth="10"
            strokeDasharray={`${(score / 100) * 326.7} 326.7`}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="ats-circular-inner">
          <span className="ats-circular-value">{score}</span>
          <span className="ats-circular-status">{label}</span>
        </div>
      </div>
      {suggestions.length > 0 && (
        <ul className="ats-circular-suggestions">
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

function PreviewThumbSketch({ templateId, accentColor }: { templateId: TemplateId; accentColor: string }) {
  if (templateId === 'classic') {
    return (
      <div className="thumb-sketch thumb-classic" style={{ ['--thumb-accent' as string]: accentColor }}>
        <div className="thumb-header" />
        <div className="thumb-rule" />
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
        </div>
      </div>
    )
  }
  return (
    <div className="thumb-sketch thumb-minimal" style={{ ['--thumb-accent' as string]: accentColor }}>
      <div className="thumb-line" />
      <div className="thumb-gap" />
      <div className="thumb-line short" />
    </div>
  )
}
