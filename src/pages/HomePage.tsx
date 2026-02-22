import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <div className="landing-page">
      <section className="landing-hero">
        <h1>Build a Resume That Gets Read.</h1>
        <p className="landing-sub">
          Craft a clean, professional resume with ATS-friendly scoring, multiple templates, and export-ready formatting.
        </p>
        <div className="landing-cta">
          <Link to="/builder" className="btn btn-primary btn-lg">
            Start Building
          </Link>
          <Link to="/preview" className="btn btn-outline btn-lg">
            Preview & Export
          </Link>
        </div>
      </section>

      <section className="landing-features">
        <h2>What You Get</h2>
        <div className="landing-feature-grid">
          <div className="landing-feature">
            <span className="landing-feature-icon">📝</span>
            <h3>Structured Builder</h3>
            <p>Personal info, experience, education, projects, skills—all in one place.</p>
          </div>
          <div className="landing-feature">
            <span className="landing-feature-icon">📊</span>
            <h3>ATS Score</h3>
            <p>Deterministic 0–100 scoring with improvement suggestions.</p>
          </div>
          <div className="landing-feature">
            <span className="landing-feature-icon">🎨</span>
            <h3>Templates & Themes</h3>
            <p>Classic, Modern, or Minimal layouts with 5 color themes.</p>
          </div>
          <div className="landing-feature">
            <span className="landing-feature-icon">📄</span>
            <h3>Export Ready</h3>
            <p>Print to PDF, copy as text, or download—formatted and clean.</p>
          </div>
        </div>
      </section>

      <section className="landing-footer-cta">
        <p>Your data is saved locally. No account required.</p>
        <Link to="/builder" className="btn btn-primary">
          Get Started →
        </Link>
      </section>
    </div>
  )
}
