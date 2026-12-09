import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { apiRequest, clearSession, getErrorMessage, getUser, presentReport } from '../api'
import '../../../admin.css'

const STATUS_FILTERS = [
  ['all', 'All statuses'],
  ['pending', 'Pending'],
  ['verified', 'Under review'],
  ['assigned', 'Assigned'],
  ['in_progress', 'In progress'],
  ['resolved', 'Resolved'],
  ['rejected', 'Rejected']
]

function AdminDashboard() {
  const user = getUser()
  const [complaints, setComplaints] = useState([])
  const [workers, setWorkers] = useState([])
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [assignmentDrafts, setAssignmentDrafts] = useState({})

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [items, staff] = await Promise.all([
        apiRequest('/admin/complaints'),
        apiRequest('/admin/workers')
      ])
      setComplaints(items.map(presentReport))
      setWorkers(staff)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [load])

  const filteredComplaints = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return complaints.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      const matchesText = [item.title, item.categoryLabel, item.location, item.citizen_name, String(item.id)]
        .some((value) => String(value || '').toLowerCase().includes(query))
      return matchesStatus && matchesText
    })
  }, [complaints, searchTerm, statusFilter])

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/login" replace />

  const updateComplaint = async (id, path, body) => {
    setBusyId(id)
    setError('')
    try {
      await apiRequest(path, {
        method: path.endsWith('/verify') || path.endsWith('/reject') ? 'PATCH' : 'POST',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined
      })
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const assign = async (complaint) => {
    const draft = assignmentDrafts[complaint.id] || {}
    if (!draft.workerId) {
      setError('Select a maintenance worker before assigning this report.')
      return
    }
    await updateComplaint(complaint.id, '/admin/maintenance/assign', {
      complaint_id: complaint.id,
      worker_id: Number(draft.workerId),
      notes: draft.notes?.trim() || null
    })
  }

  return (
    <main className="admin-container">
      <aside className="admin-sidebar"><h2>CivicFlow</h2><p>Admin Panel</p></aside>
      <section className="admin-main">
        <div className="admin-page-header">
          <div><h1>Admin Dashboard</h1><p>Signed in as {user.full_name}</p></div>
          <button type="button" onClick={() => { clearSession(); window.location.assign('/login') }}>Log out</button>
        </div>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <div className="admin-stats">
          {STATUS_FILTERS.slice(1).map(([status, label]) => (
            <div className="stat-card" key={status}><h3>{complaints.filter((item) => item.status === status).length}</h3><p>{label}</p></div>
          ))}
        </div>
        <section className="complaint-section">
          <div className="admin-list-heading"><h2>Complaints</h2><span>{filteredComplaints.length} shown</span></div>
          <div className="admin-filters">
            <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search title, category, location or citizen" aria-label="Search complaints" />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
              {STATUS_FILTERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          {loading ? <p>Loading complaints…</p> : filteredComplaints.length === 0 ? <p className="admin-empty">No complaints match these filters.</p> : (
            <div className="table-wrapper"><table><thead><tr><th>ID</th><th>Issue</th><th>Citizen</th><th>Category</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{filteredComplaints.map((item) => {
                const draft = assignmentDrafts[item.id] || { workerId: '', notes: '' }
                return <tr key={item.id}>
                  <td><Link to={`/reports/${item.id}`}>CF{item.id}</Link></td>
                  <td><Link to={`/reports/${item.id}`}>{item.title}</Link></td>
                  <td>{item.citizen_name || '—'}</td><td>{item.categoryLabel}</td><td>{item.location}</td><td>{item.statusLabel}</td>
                  <td className="admin-row-actions">
                    {item.status === 'pending' && <>
                      <button disabled={busyId === item.id} onClick={() => updateComplaint(item.id, `/admin/complaints/${item.id}/verify`)}>Verify</button>
                      <button className="reject-button" disabled={busyId === item.id} onClick={() => { const reason = window.prompt('Reason for rejection?'); if (reason?.trim()) updateComplaint(item.id, `/admin/complaints/${item.id}/reject`, { reason: reason.trim() }) }}>Reject</button>
                    </>}
                    {item.status === 'verified' && <div className="assignment-controls">
                      <select value={draft.workerId} aria-label={`Worker for report ${item.id}`} onChange={(event) => setAssignmentDrafts((previous) => ({ ...previous, [item.id]: { ...draft, workerId: event.target.value } }))}>
                        <option value="">Select worker</option>{workers.map((worker) => <option key={worker.id} value={worker.id}>{worker.full_name}</option>)}
                      </select>
                      <input value={draft.notes} placeholder="Assignment note (optional)" aria-label={`Assignment note for report ${item.id}`} onChange={(event) => setAssignmentDrafts((previous) => ({ ...previous, [item.id]: { ...draft, notes: event.target.value } }))} />
                      <button disabled={busyId === item.id} onClick={() => assign(item)}>Assign</button>
                    </div>}
                    {!['pending', 'verified'].includes(item.status) && <span>—</span>}
                  </td>
                </tr>
              })}</tbody>
            </table></div>
          )}
        </section>
      </section>
    </main>
  )
}

export default AdminDashboard
