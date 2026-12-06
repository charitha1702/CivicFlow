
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
  
  function CitizenDashboard() {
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
  
    // Temporary demo logout
    const handleLogout = () => {
      sessionStorage.removeItem('civicflow_user')
      window.location.href = '/login'
    }
  
    // Load submitted reports from localStorage
    let reports = []
  
    try {
      const savedReports = JSON.parse(
        localStorage.getItem('civicflow_reports') || '[]'
      )
  
      reports = Array.isArray(savedReports) ? savedReports : []
    } catch {
      reports = []
    }
  
    // Get an icon based on the report category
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
          (report) => report.status === 'In Progress'
        ).length.toString().padStart(2, '0'),
        description: 'Currently being addressed',
        icon: Clock3,
        color: 'orange'
      },
      {
        title: 'Resolved',
        value: reports.filter(
          (report) => report.status === 'Resolved'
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
                type="text"
                placeholder="Search your reports..."
                aria-label="Search reports"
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
  
          {/* Dashboard Content */}
          <div className="dashboard-content" id="overview">
  
            <section className="dashboard-welcome">
              <div>
                <p className="dashboard-eyebrow">
                  SUNDAY, 06 DECEMBER 2026
                </p>
  
                <h1>Good morning, Citizen.</h1>
  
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
  
                {reports.length > 0 ? (
                  reports.map((report) => (
                    <div className="report-row" key={report.id}>
  
                      <div className="report-issue">
                        <div className="report-icon">
                          {getCategoryIcon(report.category)}
                        </div>
  
                        <div>
                          <strong>{report.title}</strong>
                          <span>
                            {report.id} · {report.category}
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
  
                      <span className={`report-status ${
                        String(report.status || 'Pending')
                          .toLowerCase()
                          .replace(' ', '-')
                      }`}>
                        {report.status === 'Resolved'
                          ? <CheckCircle2 size={13} />
                          : report.status === 'Pending' || !report.status
                          ? <AlertCircle size={13} />
                          : <Clock3 size={13} />
                        }
                        {report.status || 'Pending'}
                      </span>
  
                    </div>
                  ))
                ) : (
                  <div className="reports-empty-state">
                    <FileText size={30} />
                    <h3>No reports yet</h3>
                    <p>
                      Your submitted community issues will appear here.
                    </p>
                    <Link to="/report-issue" className="action-button">
                      Report your first issue
                      <ArrowUpRight size={17} />
                    </Link>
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
  