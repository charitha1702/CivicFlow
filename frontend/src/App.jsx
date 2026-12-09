
import { useEffect, useState } from 'react'
import { MapPin, ArrowRight, Menu } from 'lucide-react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import CitizenDashboard from './pages/CitizenDashboard'
import ReportIssue from './pages/ReportIssue'
import MyReports from './pages/MyReports'
import AdminDashboard from './pages/AdminDashboard'
import WorkerDashboard from './pages/WorkerDashboard'
import ComplaintDetails from './pages/ComplaintDetails'
import { apiRequest, CATEGORY_LABELS, STATUS_LABELS } from './api'

function Home() {
  const [overview, setOverview] = useState([])
  const [overviewError, setOverviewError] = useState('')
  const [overviewLoading, setOverviewLoading] = useState(true)
  useEffect(() => {
    apiRequest('/complaints/')
      .then(setOverview)
      .catch((error) => setOverviewError(error.message))
      .finally(() => setOverviewLoading(false))
  }, [])

  const underReview = overview.filter((item) => ['pending', 'verified'].includes(item.status)).length
  const inProgress = overview.filter((item) => ['assigned', 'in_progress'].includes(item.status)).length
  const resolved = overview.filter((item) => item.status === 'resolved').length
  const recentReports = overview.slice(0, 3)

  return (
    <main>
      {/* Navigation */}
      <nav className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">
            <MapPin size={21} />
          </span>
          <span>CivicFlow</span>
        </a>

        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">
          <a href="/login" className="login-link">Log in</a>
          <a href="/register" className="nav-button">
            Get started <ArrowRight size={16} />
          </a>
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu size={23} />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="status-dot"></span>
            PUBLIC INFRASTRUCTURE, REIMAGINED
          </div>

          <h1>
            Better cities begin
            <br />
            with <span>better care.</span>
          </h1>

          <p className="hero-description">
            A smarter way to manage public infrastructure.
            Report issues, track repairs, and help build
            communities that work better for everyone.
          </p>

          <div className="hero-actions">
            <a href="/register" className="primary-button">
              Report an issue <ArrowRight size={17} />
            </a>
            <a href="#how-it-works" className="secondary-button">
              Explore how it works
            </a>
          </div>

          <div className="hero-note">
            <MapPin size={16} />
            <span>One platform. Better communities.</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-top">
              <div>
                <span className="visual-label">CIVICFLOW OVERVIEW</span>
                <h3>Community dashboard</h3>
              </div>
              <span className="live-indicator">● Live view</span>
            </div>

            <div className="map-placeholder">
              <div className="map-road road-one"></div>
              <div className="map-road road-two"></div>
              <div className="map-road road-three"></div>
              <div className="map-pin pin-one"><MapPin size={19} /></div>
              <div className="map-pin pin-two"><MapPin size={19} /></div>
              <div className="map-pin pin-three"><MapPin size={19} /></div>
              <div className="map-caption">COMMUNITY ASSET MAP</div>
            </div>

            <div className="visual-footer">
              <div>
                <span className="footer-number">01</span>
                <span>Report</span>
              </div>
              <div>
                <span className="footer-number">02</span>
                <span>Track</span>
              </div>
              <div>
                <span className="footer-number">03</span>
                <span>Resolve</span>
              </div>
            </div>
          </div>

          <div className="floating-note">
            <span className="floating-check">✓</span>
            <div>
              <strong>Every issue matters.</strong>
              <p>Every improvement counts.</p>
            </div>
          </div>
        </div>
      </section>


{/* About Section */}
<section className="about-section" id="about">

  <div className="section-heading">
    <h1 className="section-label">WHY CIVICFLOW</h1>
  </div>

  <div className="about-content">

    <div className="about-highlight">
      <span className="highlight-number">01 /</span>
      <div>
        <h3>
          Public spaces deserve
          <span> better management.</span>
        </h3>
        <p>
          From damaged roads to broken streetlights, CivicFlow
          brings citizens and maintenance teams together to
          make public infrastructure easier to manage.
        </p>
      </div>
    </div>

    <div className="about-highlight">
      <span className="highlight-number">02 /</span>
      <div>
        <h3>Making every report count.</h3>
        <p>
          A centralized platform where infrastructure issues
          are reported, reviewed, assigned and resolved with
          greater transparency.
        </p>
      </div>
    </div>

  </div>
</section>

{/* City Dashboard Preview */}
<section className="city-dashboard-section">
  <div className="city-dashboard-heading">
    <div>
      <span className="section-label">CITY AT A GLANCE</span>
      <h2>
        Your city,
        <br />
        <span>in better view.</span>
      </h2>
    </div>

    <p>
      A centralized view of infrastructure reports,
      ongoing repairs and community progress.
    </p>
  </div>

  <div className="city-dashboard">
    <div className="dashboard-topbar">
      <div>
        <span className="dashboard-eyebrow">CIVICFLOW / OVERVIEW</span>
        <h3>Community overview</h3>
      </div>
      <span className="dashboard-status"><span></span> LIVE REPORTS</span>
    </div>

    <div className="dashboard-stats">
      <div className="dashboard-stat">
        <span>Total reports</span>
        <strong>{overview.length}</strong>
        <small>All submitted reports</small>
      </div>

      <div className="dashboard-stat">
        <span>Under review</span>
        <strong>{underReview}</strong>
        <small>Awaiting verification</small>
      </div>

      <div className="dashboard-stat">
        <span>In progress</span>
        <strong>{inProgress}</strong>
        <small>Maintenance underway</small>
      </div>

      <div className="dashboard-stat">
        <span>Resolved</span>
        <strong>{resolved}</strong>
        <small>Completed reports</small>
      </div>
    </div>

    <div className="dashboard-bottom">
      <div>
        <span className="dashboard-eyebrow">RECENT ACTIVITY</span>
        <h3>Infrastructure reports</h3>
      </div>

      {overviewError ? <p role="status">Live reports are unavailable right now.</p> : overviewLoading ? <p className="home-empty-reports">Loading live reports…</p> : recentReports.length ? recentReports.map((report) => {
        const statusClass = ['assigned', 'in_progress'].includes(report.status)
          ? 'progress'
          : ['pending', 'verified'].includes(report.status) ? 'review' : report.status
        return (
          <div className="dashboard-report" key={report.id}>
            <span className="report-indicator"></span>
            <div>
              <strong>{report.title}</strong>
              <small>{CATEGORY_LABELS[report.category] || report.category}</small>
            </div>
            <span className={`report-status ${statusClass}`}>{STATUS_LABELS[report.status] || report.status}</span>
          </div>
        )
      }) : <p className="home-empty-reports">{overview.length === 0 ? 'No public reports yet.' : 'No recent reports.'}</p>}
    </div>
  </div>
</section>



      {/* Features Section */}
      <section className="features-section" id="features">
        <div className="features-heading">
          <div>
            <span className="section-label">WHAT WE OFFER</span>
            <h2>
              One platform.
              <br />
              Multiple possibilities.
            </h2>
          </div>

          <p>
            Everything needed to keep public infrastructure
            visible, organized and maintained.
          </p>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <span className="feature-number">01</span>
            <MapPin size={25} />
            <h3>Issue Reporting</h3>
            <p>
              Report damaged roads, faulty streetlights and
              other public infrastructure issues with photos
              and location details.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-number">02</span>
            <ArrowRight size={25} />
            <h3>Smart Tracking</h3>
            <p>
              Follow every reported issue through its progress,
              from initial submission to final resolution.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-number">03</span>
            <Menu size={25} />
            <h3>Asset Management</h3>
            <p>
              Maintain a centralized directory of public assets
              and access their maintenance records.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-number">04</span>
            <MapPin size={25} />
            <h3>Location Mapping</h3>
            <p>
              View reported issues and public assets through
              an interactive map.
            </p>
          </article>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="workflow-section" id="how-it-works">
        <div className="workflow-heading">
          <span className="section-label">THE PROCESS</span>
          <h2>
            From problem
            <br />
            to <span>progress.</span>
          </h2>
          <p>
            A simple, connected process that brings citizens,
            administrators and maintenance teams together.
          </p>
        </div>

        <div className="workflow-grid">
          <article className="workflow-card">
            <span className="workflow-number">01</span>
            <div className="workflow-icon">
              <MapPin size={24} />
            </div>
            <span className="workflow-role">CITIZEN</span>
            <h3>Report an issue</h3>
            <p>
              Submit an infrastructure complaint with a
              description, photograph and location.
            </p>
          </article>

          <article className="workflow-card">
            <span className="workflow-number">02</span>
            <div className="workflow-icon">
              <Menu size={24} />
            </div>
            <span className="workflow-role">ADMIN</span>
            <h3>Review & assign</h3>
            <p>
              Review submitted reports, verify the issue
              and assign maintenance personnel.
            </p>
          </article>

          <article className="workflow-card">
            <span className="workflow-number">03</span>
            <div className="workflow-icon">
              <ArrowRight size={24} />
            </div>
            <span className="workflow-role">MAINTENANCE</span>
            <h3>Resolve the issue</h3>
            <p>
              Carry out the required maintenance and
              update the progress of the work.
            </p>
          </article>

          <article className="workflow-card">
            <span className="workflow-number">04</span>
            <div className="workflow-icon">
              <MapPin size={24} />
            </div>
            <span className="workflow-role">CITIZEN</span>
            <h3>Track completion</h3>
            <p>
              Follow the report status and see when
              the issue has been resolved.
            </p>
          </article>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="/" className="brand">
              <span className="brand-icon">
                <MapPin size={21} />
              </span>
              <span>CivicFlow</span>
            </a>

            <p>
              Smarter infrastructure.
              <br />
              Better communities.
            </p>
          </div>

          <div className="footer-links">
            <div>
              <h4>EXPLORE</h4>
              <a href="#about">About us</a>
              <a href="#features">Features</a>
              <a href="#how-it-works">How it works</a>
            </div>

            <div>
              <h4>GET STARTED</h4>
              <a href="/login">Log in</a>
              <a href="/register">Create an account</a>
              <a href="/register">Report an issue</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 CivicFlow. All rights reserved.</span>
          <span>Built for better communities.</span>
        </div>
      </footer>



    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/citizen-dashboard" element={<CitizenDashboard />} />
        <Route path="/report-issue" element={<ReportIssue />} />
        <Route path="/reports" element={<MyReports />} />
        <Route path="/reports/:id" element={<ComplaintDetails />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/maintenance" element={<WorkerDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
