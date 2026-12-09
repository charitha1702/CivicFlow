
import { useEffect, useState } from 'react'
import {
  MapPin,
  LayoutDashboard,
  FileText,
  PlusCircle,
  Map,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Menu,
  LogOut
} from 'lucide-react'

import { Link, Navigate } from 'react-router-dom'
import CommunityMap from '../components/CommunityMap'
import '../App.css'
import { apiRequest, clearSession, getErrorMessage, getUser, presentReport, saveUser } from '../api'

function CitizenDashboard() {
  const [user, setUser] = useState(getUser)
  const firstName = user?.full_name?.split(' ')[0] || 'there'
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  }).toUpperCase()
  const greeting = new Date().getHours() < 12
    ? 'Good morning'
    : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const [reports, setReports] = useState([])
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [profileForm, setProfileForm] = useState(() => ({ full_name: user?.full_name || '', email: user?.email || '' }))
  const [profileMessage, setProfileMessage] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  useEffect(() => {
    let isActive = true

    setLoading(true)
    setLoadError('')

    apiRequest('/complaints/my')
      .then((data) => {
        if (isActive) {
          setReports(data.map(presentReport))
        }
      })
      .catch((error) => {
        if (isActive) {
          setLoadError(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [refreshKey])

  if (!user) return <Navigate to="/login" replace />

  if (user.role !== 'citizen') {
    return <Navigate to="/login" replace />
  }

  // Temporary demo logout
  const handleLogout = () => {
    clearSession()
    window.location.href = '/login'
  }

  const handleProfileSubmit = async (event) => {
    event.preventDefault()
    setProfileSaving(true)
    setProfileMessage('')
    try {
      const updated = await apiRequest('/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm)
      })
      saveUser(updated)
      setUser(updated)
      setProfileMessage('Account details saved.')
    } catch (error) {
      setProfileMessage(getErrorMessage(error))
    } finally {
      setProfileSaving(false)
    }
  }

  const searchValue = searchTerm.trim().toLowerCase()
  const visibleReports = reports.filter((report) => [
    report.title, report.categoryLabel, report.location, report.statusLabel, String(report.id)
  ].some((value) => String(value || '').toLowerCase().includes(searchValue))).slice(0, 5)
  const notifications = reports
    .filter((report) => report.status !== 'pending')
    .sort((first, second) => new Date(second.updated_at) - new Date(first.updated_at))
    .slice(0, 5)

  // Get an icon based on the report category
  const getCategoryIcon = (category) => {
    const icons = {
      road_damage: '🛣️',
      pothole: '🕳️',
      streetlight: '💡',
      drainage: '💧',
      bus_stop: '🚌',
      other: '📌'
    }

    return icons[category] || '📌'
  }

  // Calculate dashboard statistics
  const stats = [
    {
      title: 'Total Reports',
      value: reports.length.toString().padStart(2, '0'),
      description: 'Issues reported by you',
      icon: FileText,
      color: 'blue'
    },
    {
      title: 'In Progress',
      value: reports.filter(
        (report) => ['assigned', 'in_progress'].includes(report.status)
      ).length.toString().padStart(2, '0'),
      description: 'Currently being addressed',
      icon: Clock3,
      color: 'orange'
    },
    {
      title: 'Resolved',
      value: reports.filter(
        (report) => report.status === 'resolved'
      ).length.toString().padStart(2, '0'),
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'green'
    }
  ]

  return (
    <div className="citizen-dashboard">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">

        <Link to="/" className="brand dashboard-brand">
          <span className="brand-icon">
            <MapPin size={21} />
          </span>
          CivicFlow
        </Link>

        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">
          <a href="#overview" className="sidebar-link active">
            <LayoutDashboard size={19} />
            Overview
          </a>

          <Link to="/reports" className="sidebar-link">
            <FileText size={19} />
            My Reports
          </Link>

          <Link to="/report-issue" className="sidebar-link">
            <PlusCircle size={19} />
            Report an Issue
          </Link>

          <a href="#community-map" className="sidebar-link">
            <Map size={19} />
            Community Map
          </a>
        </nav>

        <div className="sidebar-bottom">
          <p className="sidebar-label">PREFERENCES</p>

          <button type="button" className="sidebar-link" onClick={() => setSettingsOpen((open) => !open)} aria-expanded={settingsOpen}>
            <Settings size={19} />
            Account settings
          </button>

          <button
            type="button"
            className="sidebar-link logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">C</div>
            <div>
              <strong>{user.full_name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Topbar */}
        <header className="dashboard-topbar">
          <div className="topbar-mobile">
            <Menu size={22} />
            <strong>CivicFlow</strong>
          </div>

          <div className="dashboard-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search your reports..."
              aria-label="Search reports"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="topbar-actions">
            <button
              className="notification-button"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
              onClick={() => setNotificationOpen((open) => !open)}
            >
              <Bell size={19} />
              {notifications.length > 0 && <span className="notification-dot"></span>}
            </button>
            {notificationOpen && (
              <div className="notification-panel">
                <h3>Recent report updates</h3>
                {notifications.length ? notifications.map((report) => (
                  <Link key={report.id} to={`/reports/${report.id}`} onClick={() => setNotificationOpen(false)}>
                    <strong>{report.title}</strong>
                    <span>{report.statusLabel} · {report.date}</span>
                  </Link>
                )) : <p>No report updates yet.</p>}
              </div>
            )}

            <div className="topbar-avatar">C</div>
          </div>
        </header>

        {settingsOpen && (
          <section className="account-settings" id="settings">
            <div className="account-settings-heading"><div><h2>Account settings</h2><p>Update the name and email used for your CivicFlow account.</p></div><button type="button" onClick={() => setSettingsOpen(false)}>Close</button></div>
            <form onSubmit={handleProfileSubmit}>
              <label htmlFor="profile-name">Full name</label>
              <input id="profile-name" value={profileForm.full_name} minLength={2} maxLength={100} required onChange={(event) => setProfileForm((form) => ({ ...form, full_name: event.target.value }))} />
              <label htmlFor="profile-email">Email address</label>
              <input id="profile-email" type="email" value={profileForm.email} maxLength={150} required onChange={(event) => setProfileForm((form) => ({ ...form, email: event.target.value }))} />
              <button type="submit" disabled={profileSaving}>{profileSaving ? 'Saving…' : 'Save changes'}</button>
              {profileMessage && <p role="status">{profileMessage}</p>}
            </form>
          </section>
        )}

        {/* Dashboard Content */}
        <div className="dashboard-content" id="overview">

          <section className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">
                {today}
              </p>

              <h1>{greeting}, {firstName}.</h1>

              <p>
                Here's what's happening with your community reports.
              </p>
            </div>

            <Link
              to="/report-issue"
              className="dashboard-primary-button"
            >
              <PlusCircle size={18} />
              Report an issue
            </Link>
          </section>

          {/* Statistics */}
          <section className="dashboard-stats">

            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <article className="stat-card" key={stat.title}>
                  <div className={`stat-icon ${stat.color}`}>
                    <Icon size={21} />
                  </div>

                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                  <span>{stat.description}</span>
                </article>
              )
            })}

          </section>

          {/* Quick Action */}
          <section className="dashboard-action" id="report-issue">
            <div className="action-icon">
              <PlusCircle size={25} />
            </div>

            <div className="action-content">
              <h3>Something needs attention?</h3>
              <p>
                Spotted a damaged road, broken streetlight or
                overflowing drain? Let your local authorities know.
              </p>
            </div>

            <Link to="/report-issue" className="action-button">
              Get started <ArrowUpRight size={17} />
            </Link>
          </section>

          {/* Reports */}
          <section className="reports-section" id="reports">

            <div className="section-heading">
              <div>
                <h2>Your recent reports</h2>
                <p>Keep track of the issues you've submitted.</p>
              </div>
              <button
                type="button"
                className="view-all"
                onClick={() => setRefreshKey((key) => key + 1)}
                disabled={loading}
              >
                {loading ? 'Refreshing...' : 'Refresh'}
              </button>
              <Link to="/reports" className="view-all">
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="reports-table">

              <div className="reports-table-header">
                <span>ISSUE</span>
                <span>LOCATION</span>
                <span>DATE REPORTED</span>
                <span>STATUS</span>
              </div>
              {loading ? (
                <p role="status">Loading your reports...</p>
              ) : loadError ? (
                <p role="alert">{loadError}</p>
              ) : visibleReports.length > 0 ? (
                visibleReports.map((report) => (
                  <div className="report-row" key={report.id}>

                    <div className="report-issue">
                      <div className="report-icon">
                        {getCategoryIcon(report.category)}
                      </div>

                      <div>
                        <strong>{report.title}</strong>
                        <span>
                          CF{report.id} · {report.categoryLabel}
                        </span>
                      </div>
                    </div>

                    <span className="report-location">
                      <MapPin size={14} />
                      {report.location}
                    </span>

                    <span className="report-date">
                      {report.date}
                    </span>

                    <span className={`report-status ${String(report.status || 'pending').replaceAll('_', '-')
                      }`}>
                      {report.status === 'resolved'
                        ? <CheckCircle2 size={13} />
                        : report.status === 'pending'
                          ? <AlertCircle size={13} />
                          : <Clock3 size={13} />
                      }
                      {report.statusLabel}
                    </span>

                  </div>
                ))
              ) : (
                <div className="reports-empty-state">
                  <FileText size={30} />
                  <h3>{reports.length ? 'No matching reports' : 'No reports yet'}</h3>
                  <p>
                    {reports.length ? 'Try a different search term.' : 'Your submitted community issues will appear here.'}
                  </p>
                  {reports.length === 0 && <Link to="/report-issue" className="action-button">
                    Report your first issue
                    <ArrowUpRight size={17} />
                  </Link>}
                </div>
              )}

            </div>
          </section>

          {/* Community Map */}
          <section
            className="community-map-section"
            id="community-map"
          >
            <div className="section-heading">
              <div>
                <h2>Community overview</h2>
                <p>
                  Explore infrastructure issues around your area.
                </p>
              </div>
            </div>

            <CommunityMap />

          </section>

        </div>

      </main>
    </div>
  )
}

export default CitizenDashboard

