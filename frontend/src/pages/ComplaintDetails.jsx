import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock3, MapPin } from 'lucide-react'
import { apiRequest, getErrorMessage, getUser, presentReport } from '../api'
import '../App.css'

function ComplaintDetails() {
  const { id } = useParams()
  const user = getUser()
  const [complaint, setComplaint] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest(`/complaints/${id}`)
      .then((data) => setComplaint({ ...presentReport(data), history: data.history || [] }))
      .catch((requestError) => setError(getErrorMessage(requestError)))
  }, [id])

  if (!user) return <Navigate to="/login" replace />

  const backTo = user.role === 'admin' ? '/admin' : user.role === 'worker' ? '/maintenance' : '/reports'
  if (error) {
    return <main className="complaint-detail-page"><Link to={backTo}><ArrowLeft size={16} /> Back</Link><p role="alert">{error}</p></main>
  }
  if (!complaint) return <main className="complaint-detail-page"><p>Loading report…</p></main>

  return (
    <main className="complaint-detail-page">
      <Link className="detail-back" to={backTo}><ArrowLeft size={17} /> Back to {user.role === 'citizen' ? 'my reports' : 'dashboard'}</Link>
      <header className="complaint-detail-header">
        <p className="dashboard-eyebrow">REPORT CF{complaint.id} · {complaint.categoryLabel}</p>
        <h1>{complaint.title}</h1>
        <span className={`report-status ${complaint.status.replaceAll('_', '-')}`}>{complaint.statusLabel}</span>
      </header>

      <div className="complaint-detail-grid">
        <section className="detail-card">
          <h2>Issue details</h2>
          <p className="detail-description">{complaint.description}</p>
          <p className="detail-meta"><MapPin size={16} /> {complaint.location}</p>
          <p className="detail-meta"><Clock3 size={16} /> Reported {complaint.date}</p>
          {complaint.imageUrl && <a href={complaint.imageUrl} target="_blank" rel="noreferrer"><img className="complaint-photo" src={complaint.imageUrl} alt={`Photo for ${complaint.title}`} /></a>}
          {complaint.rejection_reason && <p className="detail-rejection"><strong>Rejection reason:</strong> {complaint.rejection_reason}</p>}
          {complaint.assignment && (
            <div className="assignment-detail">
              <h3>Maintenance assignment</h3>
              <p><strong>Assigned to:</strong> {complaint.assignment.worker_name || 'Maintenance worker'}</p>
              {complaint.assignment.notes && <p><strong>Instructions:</strong> {complaint.assignment.notes}</p>}
            </div>
          )}
        </section>

        <section className="detail-card">
          <h2>Status history</h2>
          {complaint.history.length ? (
            <ol className="status-timeline">
              {complaint.history.map((entry) => (
                <li key={entry.id}>
                  <strong>{({ pending: 'Submitted', verified: 'Verified', rejected: 'Rejected', assigned: 'Assigned', in_progress: 'Work started', resolved: 'Resolved' })[entry.new_status] || entry.new_status}</strong>
                  <time>{new Date(entry.changed_at).toLocaleString()}</time>
                  {entry.changed_by_name && <span>by {entry.changed_by_name}</span>}
                  {entry.note && <p>{entry.note}</p>}
                </li>
              ))}
            </ol>
          ) : <p>No status updates yet.</p>}
        </section>
      </div>
    </main>
  )
}

export default ComplaintDetails
