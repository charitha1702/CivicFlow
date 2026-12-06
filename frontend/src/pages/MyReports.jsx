
import { useState } from 'react'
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
  LogOut,
  Filter,
  ClipboardList
} from 'lucide-react'

import { Link, Navigate } from 'react-router-dom'
import '../App.css'

function MyReports() {
  const session = sessionStorage.getItem('civicflow_user')

  if (!session) {
    return <Navigate to="/login" replace />
  }

  let user

  try {
    user = JSON.parse(session)
  } catch {
    sessionStorage.removeItem('civicflow_user')
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'citizen') {
    return <Navigate to="/login" replace />
  }

  const handleLogout = () => {
    sessionStorage.removeItem('civicflow_user')
    window.location.href = '/login'
  }

  let reports = []

  try {
    const savedReports = JSON.parse(
      localStorage.getItem('civicflow_reports') || '[]'
    )

    reports = Array.isArray(savedReports) ? savedReports : []
  } catch {
    reports = []
  }

  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const filters = ['All', 'Pending', 'In Progress', 'Resolved']

  const getCategoryIcon = (category) => {
    const icons = {
      Roads: '🛣️',
      Streetlights: '💡',
      Drainage: '💧',
      'Water Supply': '🚰',
      'Waste Management': '🗑️',
      'Public Spaces': '🌳',
      Other: '📌'
    }

    return icons[category] || '📌'
  }

  const getStatusIcon = (status) => {
    if (status === 'Resolved') return <CheckCircle2 size={14} />
    if (status === 'Pending') return <AlertCircle size={14} />
    return <Clock3 size={14} />
  }

  const filteredReports = reports.filter((report) => {
    const matchesFilter =
      activeFilter === 'All' || report.status === activeFilter

    const searchValue = searchTerm.toLowerCase()

    const matchesSearch = [
      report.title,
      report.id,
      report.category,
      report.location
    ].some((value) =>
      String(value || '').toLowerCase().includes(searchValue)
    )

    return matchesFilter && matchesSearch
  })

  const stats = [
    {
      label: 'Total reports',
      value: reports.length,
      icon: FileText,
      color: 'blue'
    },
    {
      label: 'Pending',
      value: reports.filter((r) => r.status === 'Pending').length,
      icon: AlertCircle,
      color: 'orange'
    },
    {
      label: 'In progress',
      value: reports.filter((r) => r.status === 'In Progress').length,
      icon: Clock3,
      color: 'purple'
    },
    {
      label: 'Resolved',
      value: reports.filter((r) => r.status === 'Resolved').length,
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
          <Link to="/citizen-dashboard" className="sidebar-link">
            <LayoutDashboard size={19} />
            Overview
          </Link>

          <Link to="/reports" className="sidebar-link active">
            <FileText size={19} />
            My Reports
          </Link>

          <Link to="/report-issue" className="sidebar-link">
            <PlusCircle size={19} />
            Report an Issue
          </Link>

          <Link to="/citizen-dashboard#community-map" className="sidebar-link">
            <Map size={19} />
            Community Map
          </Link>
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
            <div className="profile-avatar">C</div>
            <div>
              <strong>Citizen User</strong>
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
              type="search"
              placeholder="Search your reports..."
              aria-label="Search your reports"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="topbar-actions">
            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span></span>
            </button>

            <div className="topbar-avatar">C</div>
          </div>
        </header>

        {/* Page Content */}
        <div className="dashboard-content my-reports-content">

          <section className="dashboard-welcome">
            <div>
              <p className="dashboard-eyebrow">CITIZEN PORTAL / MY REPORTS</p>
              <h1>Your submitted reports.</h1>
              <p>
                Track the progress of every issue you've reported to your
                local authorities.
              </p>
            </div>

            <Link to="/report-issue" className="dashboard-primary-button">
              <PlusCircle size={18} />
              Report an issue
            </Link>
          </section>

          {/* Statistics */}
          <section className="my-reports-stats">
            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <article className="my-report-stat-card" key={stat.label}>
                  <div className={`stat-icon ${stat.color}`}>
                    <Icon size={20} />
                  </div>

                  <div>
                    <p>{stat.label}</p>
                    <h2>{String(stat.value).padStart(2, '0')}</h2>
                  </div>
                </article>
              )
            })}
          </section>

          {/* Report List */}
          <section className="my-reports-section">

            <div className="my-reports-heading">
              <div>
                <h2>All your reports</h2>
                <p>
                  {reports.length} {reports.length === 1 ? 'report' : 'reports'} submitted so far
                </p>
              </div>

              <div className="my-reports-total">
                <ClipboardList size={17} />
                Report history
              </div>
            </div>

            {/* Filters */}
            <div className="my-reports-toolbar">
              <div className="my-report-filters">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    className={`my-report-filter ${
                      activeFilter === filter ? 'active' : ''
                    }`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                    {filter === 'All' && (
                      <span>{reports.length}</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="my-reports-search-label">
                <Filter size={15} />
                Filter reports
              </div>
            </div>

            {/* Reports */}
            <div className="my-reports-list">

              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <article className="my-report-card" key={report.id}>

                    <div className="my-report-card-icon">
                      {getCategoryIcon(report.category)}
                    </div>

                    <div className="my-report-card-info">
                      <div className="my-report-title-row">
                        <h3>{report.title}</h3>

                        <span className={`report-status ${
                          String(report.status || 'Pending')
                            .toLowerCase()
                            .replace(' ', '-')
                        }`}>
                          {getStatusIcon(report.status)}
                          {report.status || 'Pending'}
                        </span>
                      </div>

                      <p className="my-report-category">
                        {report.category}
                      </p>

                      <div className="my-report-meta">
                        <span>
                          <MapPin size={14} />
                          {report.location}
                        </span>

                        <span>
                          <FileText size={14} />
                          {report.id}
                        </span>

                        <span>
                          <Clock3 size={14} />
                          {report.date}
                        </span>
                      </div>
                    </div>

                  </article>
                ))
              ) : (
                <div className="my-reports-empty">
                  <div className="my-reports-empty-icon">
                    <FileText size={28} />
                  </div>

                  <h3>
                    {reports.length === 0
                      ? 'No reports submitted yet'
                      : 'No matching reports found'}
                  </h3>

                  <p>
                    {reports.length === 0
                      ? 'When you report a community issue, it will appear here.'
                      : 'Try changing your search or selecting another status filter.'}
                  </p>

                  {reports.length === 0 && (
                    <Link to="/report-issue" className="action-button">
                      Submit your first report
                      <ArrowUpRight size={17} />
                    </Link>
                  )}
                </div>
              )}

            </div>
          </section>

          <p className="my-reports-note">
            <AlertCircle size={15} />
            Report information currently uses local demo storage.
            Live status updates will be available after backend integration.
          </p>

        </div>
      </main>
    </div>
  )
}

export default MyReports
