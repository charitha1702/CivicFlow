
import { useEffect, useMemo, useState } from 'react'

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
import { apiRequest } from '../services/api'
import '../App.css'

function CitizenDashboard() {
  const session = sessionStorage.getItem('civicflow_user')
  const token = sessionStorage.getItem('civicflow_token')

  let storedUser = null

  try {
    storedUser = session ? JSON.parse(session) : null
  } catch {
    sessionStorage.removeItem('civicflow_user')
  }

  const [user, setUser] = useState(storedUser)
  const [reports, setReports] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadDashboard = async () => {
      try {
        setIsLoading(true)
        setError('')

        const [profile, complaints] = await Promise.all([
          apiRequest('/auth/me'),
          apiRequest('/complaints/my')
        ])

        if (!isMounted) return

        if (profile.role !== 'citizen') {
          sessionStorage.removeItem('civicflow_token')
          sessionStorage.removeItem('civicflow_user')
          window.location.href = '/login'
          return
        }

        setUser(profile)
        sessionStorage.setItem('civicflow_user', JSON.stringify(profile))

        setReports(Array.isArray(complaints) ? complaints : [])
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load your dashboard.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    if (token) {
      loadDashboard()
    }

    return () => {
      isMounted = false
    }
  }, [token])

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />
  }

  if (storedUser.role !== 'citizen') {
    return <Navigate to="/login" replace />
  }

  const handleLogout = () => {
    sessionStorage.removeItem('civicflow_token')
    sessionStorage.removeItem('civicflow_user')
    window.location.href = '/login'
  }

  const categoryIcons = {
    road_damage: '🛣️',
    pothole: '🚧',
    streetlight: '💡',
    drainage: '💧',
    bus_stop: '🚌',
    other: '📌'
  }

  const categoryLabels = {
    road_damage: 'Road Damage',
    pothole: 'Pothole',
    streetlight: 'Streetlight',
    drainage: 'Drainage',
    bus_stop: 'Bus Stop',
    other: 'Other'
  }

  const statusLabels = {
    pending: 'Pending',
    verified: 'Verified',
    rejected: 'Rejected',
    assigned: 'Assigned',
    in_progress: 'In Progress',
    resolved: 'Resolved'
  }

  const getStatusLabel = (status) => {
    return statusLabels[status] || status || 'Pending'
  }

  const getCategoryLabel = (category) => {
    return categoryLabels[category] || category || 'Other'
  }

  const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    if (!query) return reports

    return reports.filter((report) => {
      return [
        report.title,
        report.category,
        report.address,
        report.status,
        report.id
      ].some((value) =>
        String(value || '').toLowerCase().includes(query)
      )
    })
  }, [reports, searchQuery])

  const stats = [
    {
      title: 'Total Reports',
      value: reports.length,
      description: 'Issues reported by you',
      icon: FileText,
      color: 'blue'
    },
    {
      title: 'In Progress',
      value: reports.filter(
        (report) =>
          report.status === 'assigned' ||
          report.status === 'in_progress'
      ).length,
      description: 'Currently being addressed',
      icon: Clock3,
      color: 'orange'
    },
    {
      title: 'Resolved',
      value: reports.filter(
        (report) => report.status === 'resolved'
      ).length,
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'green'
    }
  ]

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).toUpperCase()

  const firstName = user?.full_name?.trim().split(' ')[0] || 'Citizen'
  const avatarLetter = firstName.charAt(0).toUpperCase()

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

          <a href="#settings" className="sidebar-link">
            <Settings size={19} />
            Settings
          </a>

          <button
            type="button"
            className="sidebar-link logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">{avatarLetter}</div>
            <div>
              <strong>{user?.full_name || 'Citizen'}</strong>
              <span>Community Member</span>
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
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="topbar-actions">
            <button
              className="notification-button"
              aria-label="Notifications"
              type="button"
            >
              <Bell size={19} />
              <span></span>
            </button>

            <div className="topbar-avatar">{avatarLetter}</div>
          </div>

        </header>

        {/* Dashboard Content */}
        <div className="dashboard-content" id="overview">

          <section className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">{today}</p>

              <h1>Good to see you, {firstName}.</h1>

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

          {/* Loading / Error */}
          {isLoading && (
            <p role="status">Loading your dashboard...</p>
          )}

          {error && (
            <p className="auth-feedback" role="alert">
              {error}
            </p>
          )}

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
                  <h2>{String(stat.value).padStart(2, '0')}</h2>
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

              {!isLoading && filteredReports.length > 0 ? (
                filteredReports.slice(0, 5).map((report) => {
                  const status = report.status || 'pending'

                  return (
                    <div className="report-row" key={report.id}>

                      <div className="report-issue">
                        <div className="report-icon">
                          {categoryIcons[report.category] || '📌'}
                        </div>

                        <div>
                          <strong>{report.title}</strong>
                          <span>
                            #{report.id} · {getCategoryLabel(report.category)}
                          </span>
                        </div>
                      </div>

                      <span className="report-location">
                        <MapPin size={14} />
                        {report.address ||
                          `${report.latitude}, ${report.longitude}`}
                      </span>

                      <span className="report-date">
                        {formatDate(report.created_at)}
                      </span>

                      <span className={`report-status ${
                        status.replace('_', '-')
                      }`}>
                        {status === 'resolved'
                          ? <CheckCircle2 size={13} />
                          : status === 'pending' || status === 'rejected'
                          ? <AlertCircle size={13} />
                          : <Clock3 size={13} />
                        }
                        {getStatusLabel(status)}
                      </span>

                    </div>
                  )
                })
              ) : !isLoading ? (
                <div className="reports-empty-state">
                  <FileText size={30} />

                  <h3>
                    {searchQuery
                      ? 'No matching reports'
                      : 'No reports yet'}
                  </h3>

                  <p>
                    {searchQuery
                      ? 'Try searching with a different keyword.'
                      : 'Your submitted community issues will appear here.'}
                  </p>

                  {!searchQuery && (
                    <Link to="/report-issue" className="action-button">
                      Report your first issue
                      <ArrowUpRight size={17} />
                    </Link>
                  )}
                </div>
              ) : null}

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
